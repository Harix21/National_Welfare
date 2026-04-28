const pool = require('../config/db');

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

// helper to convert snake_case columns from database into camelCase for frontend convenience
function snakeToCamel(obj) {
  const newObj = {};
  for (const key in obj) {
    if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
    const camel = key.replace(/_([a-z])/g, (m, g) => g.toUpperCase());
    newObj[camel] = obj[key];
  }
  return newObj;
}

exports.getSummary = async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const sql = `
      SELECT
        COALESCE(SUM(sm.beneficiaries),0) as total_beneficiaries,
        COALESCE(SUM(sm.funds_allocated),0) as total_funds_allocated,
        COALESCE(SUM(sm.funds_used),0) as total_funds_used,
        COALESCE(AVG(sm.completion_rate),0) as avg_completion_rate
      FROM scheme_metrics sm
      JOIN districts d ON sm.district_id = d.id
      JOIN states s ON d.state_id = s.id
      JOIN schemes sch ON sm.scheme_id = sch.id
      ${where}
    `;
    const [rows] = await pool.query(sql, params);
    const result = snakeToCamel(rows[0]);
    // ensure numbers
    result.totalBeneficiaries = Number(result.totalBeneficiaries);
    result.totalFundsAllocated = Number(result.totalFundsAllocated);
    result.totalFundsUsed = Number(result.totalFundsUsed);
    result.avgCompletionRate = parseFloat(result.avgCompletionRate);
    res.json(result);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getMetrics = async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const sql = `
      SELECT
        sm.id,
        sch.scheme_name,
        sch.ministry,
        sch.description,
        s.state_name,
        d.district_name,
        sm.date,
        sm.beneficiaries,
        sm.funds_allocated,
        sm.funds_used,
        sm.completion_rate
      FROM scheme_metrics sm
      JOIN schemes sch ON sm.scheme_id = sch.id
      JOIN districts d ON sm.district_id = d.id
      JOIN states s ON d.state_id = s.id
      ${where}
    `;
    const [rows] = await pool.query(sql, params);
    // convert each row to camelCase keys for front-end
    const formatted = rows.map((r) => {
      const obj = snakeToCamel(r);
      obj.beneficiaries = Number(obj.beneficiaries);
      obj.fundsAllocated = Number(obj.fundsAllocated);
      obj.fundsUsed = Number(obj.fundsUsed);
      obj.completionRate = parseFloat(obj.completionRate);
      return obj;
    });
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getDistrictPerformance = async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const sql = `
      SELECT
        d.district_name as district,
        SUM(sm.beneficiaries) as beneficiaries,
        AVG(sm.completion_rate) as completion_rate
      FROM scheme_metrics sm
      JOIN districts d ON sm.district_id = d.id
      JOIN states s ON d.state_id = s.id
      JOIN schemes sch ON sm.scheme_id = sch.id
      ${where}
      GROUP BY d.district_name
    `;
    const [rows] = await pool.query(sql, params);
    // convert keys and ensure numeric types
    const formatted = rows.map((r) => {
      const obj = snakeToCamel(r);
      obj.beneficiaries = Number(obj.beneficiaries);
      obj.completionRate = parseFloat(obj.completionRate);
      return obj;
    });
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getMonthlyTrend = async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const sql = `
      SELECT
        DATE_FORMAT(sm.date, '%b') as month,
        SUM(sm.beneficiaries) as beneficiaries,
        SUM(sm.funds_used) as funds_used,
        SUM(sm.funds_allocated) as funds_allocated,
        AVG(sm.completion_rate) as completion_rate
      FROM scheme_metrics sm
      JOIN districts d ON sm.district_id = d.id
      JOIN states s ON d.state_id = s.id
      JOIN schemes sch ON sm.scheme_id = sch.id
      ${where}
      GROUP BY YEAR(sm.date), MONTH(sm.date)
      ORDER BY YEAR(sm.date), MONTH(sm.date)
    `;
    const [rows] = await pool.query(sql, params);
    const formatted = rows.map(r => {
      const obj = snakeToCamel(r);
      obj.beneficiaries = Number(obj.beneficiaries);
      obj.fundsUsed = Number(obj.fundsUsed);
      obj.fundsAllocated = Number(obj.fundsAllocated);
      obj.completionRate = parseFloat(obj.completionRate);
      return obj;
    });
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getFundUtilization = async (req, res) => {
  try {
    const { where, params } = buildFilters(req.query);
    const sql = `
      SELECT
        sch.scheme_name as name,
        COALESCE(SUM(sm.funds_used),0) as value
      FROM scheme_metrics sm
      JOIN districts d ON sm.district_id = d.id
      JOIN states s ON d.state_id = s.id
      JOIN schemes sch ON sm.scheme_id = sch.id
      ${where}
      GROUP BY sch.scheme_name
    `;
    const [rows] = await pool.query(sql, params);
    const formatted = rows.map(r => {
      return {
        name: r.name,
        value: Number(r.value)
      };
    });
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
