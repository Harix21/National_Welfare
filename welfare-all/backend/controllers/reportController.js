const pool = require('../config/db');
const { Parser } = require('json2csv');
const PDFDocument = require('pdfkit');
const stream = require('stream');

// reuse buildFilters from dashboardController
function buildFilters(query) {
  const { state, district, scheme, startDate, endDate } = query;
  const conditions = [];
  const params = [];

  if (state) {
    conditions.push('s.state_name = ?');
    params.push(state);
  }
  if (district) {
    conditions.push('d.district_name = ?');
    params.push(district);
  }
  if (scheme) {
    conditions.push('sch.scheme_name = ?');
    params.push(scheme);
  }
  if (startDate) {
    conditions.push('sm.date >= ?');
    params.push(startDate);
  }
  if (endDate) {
    conditions.push('sm.date <= ?');
    params.push(endDate);
  }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return { where, params };
}

// simple in-memory recent reports list
const recentReports = [];

// translation headers
const headers = {
  en: {
    monthly: ['month','beneficiaries','funds_allocated','funds_used','completion_rate'],
    district: ['district','beneficiaries','funds_allocated','funds_used','completion_rate'],
    scheme: ['scheme','beneficiaries','funds_allocated','funds_used','completion_rate'],
    fund: ['scheme','funds_allocated','funds_used','remaining'],
  },
  hi: {
    monthly: ['महीना','लाभार्थी','आवंटित_धन','उपयोग_धन','पूरा_दर'],
    district: ['जिला','लाभार्थी','आवंटित_धन','उपयोग_धन','पूरा_दर'],
    scheme: ['योजना','लाभार्थी','आवंटित_धन','उपयोग_धन','पूरा_दर'],
    fund: ['योजना','आवंटित_धन','उपयोग_धन','शेष'],
  }
};

exports.generateReport = async (req, res) => {
  try {
    const { reportType, format = 'csv', lang = 'en' } = req.body;
    const { where, params } = buildFilters(req.body);
    let sql;

    switch (reportType) {
      case 'monthly':
        sql = `
          SELECT
            DATE_FORMAT(sm.date, '%b %Y') as month,
            SUM(sm.beneficiaries) as beneficiaries,
            SUM(sm.funds_allocated) as funds_allocated,
            SUM(sm.funds_used) as funds_used,
            AVG(sm.completion_rate) as completion_rate
          FROM scheme_metrics sm
          JOIN districts d ON sm.district_id = d.id
          JOIN states s ON d.state_id = s.id
          JOIN schemes sch ON sm.scheme_id = sch.id
          ${where}
          GROUP BY YEAR(sm.date), MONTH(sm.date)
          ORDER BY YEAR(sm.date), MONTH(sm.date)
        `;
        break;
      case 'district':
        sql = `
          SELECT
            d.district_name as district,
            SUM(sm.beneficiaries) as beneficiaries,
            SUM(sm.funds_allocated) as funds_allocated,
            SUM(sm.funds_used) as funds_used,
            AVG(sm.completion_rate) as completion_rate
          FROM scheme_metrics sm
          JOIN districts d ON sm.district_id = d.id
          JOIN states s ON d.state_id = s.id
          JOIN schemes sch ON sm.scheme_id = sch.id
          ${where}
          GROUP BY d.district_name
        `;
        break;
      case 'scheme':
        sql = `
          SELECT
            sch.scheme_name as scheme,
            SUM(sm.beneficiaries) as beneficiaries,
            SUM(sm.funds_allocated) as funds_allocated,
            SUM(sm.funds_used) as funds_used,
            AVG(sm.completion_rate) as completion_rate
          FROM scheme_metrics sm
          JOIN districts d ON sm.district_id = d.id
          JOIN states s ON d.state_id = s.id
          JOIN schemes sch ON sm.scheme_id = sch.id
          ${where}
          GROUP BY sch.scheme_name
        `;
        break;
      case 'fund':
        sql = `
          SELECT
            sch.scheme_name as scheme,
            SUM(sm.funds_allocated) as funds_allocated,
            SUM(sm.funds_used) as funds_used,
            SUM(sm.funds_allocated)-SUM(sm.funds_used) as remaining
          FROM scheme_metrics sm
          JOIN districts d ON sm.district_id = d.id
          JOIN states s ON d.state_id = s.id
          JOIN schemes sch ON sm.scheme_id = sch.id
          ${where}
          GROUP BY sch.scheme_name
        `;
        break;
      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }

    const [rows] = await pool.query(sql, params);

    // record recent report
    const reportRecord = {
      id: recentReports.length + 1,
      type: reportType,
      generatedAt: new Date().toISOString(),
      params: { ...req.body },
    };
    recentReports.unshift(reportRecord);
    if (recentReports.length > 20) recentReports.pop();

    // choose output format
    const fileName = `${reportType}-${Date.now()}.${format}`;

    if (format === 'pdf') {
      // simple PDF with headers and rows
      const doc = new PDFDocument();
      const passthrough = new stream.PassThrough();
      res.setHeader('Content-disposition', `attachment; filename="${fileName}"`);
      res.setHeader('Content-type', 'application/pdf');
      doc.pipe(passthrough);
      doc.fontSize(16).text(`${reportType} report`, { underline: true });
      doc.moveDown();
      const cols = headers[lang][reportType];
      // add table header
      doc.fontSize(12).text(cols.join(' | '));
      doc.moveDown(0.5);
      rows.forEach(r => {
        const line = cols.map(c => r[c] || '').join(' | ');
        doc.text(line);
      });
      doc.end();
      return passthrough.pipe(res);
    }

    // default to csv/excel/csvlike
    const cols = headers[lang][reportType];
    const parser = new Parser({ fields: cols });
    const csv = parser.parse(rows);
    res.setHeader('Content-disposition', `attachment; filename="${fileName}"`);
    if (format === 'excel') {
      res.setHeader(
        'Content-type',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      );
    } else {
      res.setHeader('Content-type', 'text/csv');
    }
    return res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Could not generate report' });
  }
};

exports.listRecent = (req, res) => {
  res.json(recentReports);
};
