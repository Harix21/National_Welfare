const pool = require('../config/db');

exports.createMetrics = async (req, res) => {
  try {
    // Accept frontend-friendly payloads: { schemeName, state, district, date?, beneficiaries, fundsAllocated, fundsUsed, completionRate }
    let { scheme_id, district_id, date, beneficiaries, funds_allocated, funds_used, completion_rate } = req.body;

    // map alternate names
    if (!scheme_id && req.body.schemeName) {
      const [srows] = await pool.query(`SELECT id FROM schemes WHERE scheme_name = ? LIMIT 1`, [req.body.schemeName]);
      if (srows.length > 0) scheme_id = srows[0].id;
    }
    if (!district_id && req.body.district) {
      // try to find district by name (and optionally state)
      if (req.body.state) {
        const [drows] = await pool.query(`SELECT d.id FROM districts d JOIN states s ON d.state_id = s.id WHERE d.district_name = ? AND s.state_name = ? LIMIT 1`, [req.body.district, req.body.state]);
        if (drows.length > 0) district_id = drows[0].id;
      } else {
        const [drows] = await pool.query(`SELECT id FROM districts WHERE district_name = ? LIMIT 1`, [req.body.district]);
        if (drows.length > 0) district_id = drows[0].id;
      }
    }

    // map alternate numeric names
    beneficiaries = beneficiaries || req.body.beneficiaries;
    funds_allocated = funds_allocated || req.body.fundsAllocated;
    funds_used = funds_used || req.body.fundsUsed;
    completion_rate = completion_rate || req.body.completionRate;
    date = date || req.body.date || new Date();

    const sql = `
      INSERT INTO scheme_metrics
        (scheme_id, district_id, date, beneficiaries, funds_allocated, funds_used, completion_rate)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await pool.query(sql, [
      scheme_id,
      district_id,
      date,
      beneficiaries,
      funds_allocated,
      funds_used,
      completion_rate,
    ]);
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateMetrics = async (req, res) => {
  try {
    const { id } = req.params;
    // allow frontend-friendly field names similar to createMetrics
    let { scheme_id, district_id, date, beneficiaries, funds_allocated, funds_used, completion_rate } = req.body;
    if (!scheme_id && req.body.schemeName) {
      const [srows] = await pool.query(`SELECT id FROM schemes WHERE scheme_name = ? LIMIT 1`, [req.body.schemeName]);
      if (srows.length > 0) scheme_id = srows[0].id;
    }
    if (!district_id && req.body.district) {
      if (req.body.state) {
        const [drows] = await pool.query(`SELECT d.id FROM districts d JOIN states s ON d.state_id = s.id WHERE d.district_name = ? AND s.state_name = ? LIMIT 1`, [req.body.district, req.body.state]);
        if (drows.length > 0) district_id = drows[0].id;
      } else {
        const [drows] = await pool.query(`SELECT id FROM districts WHERE district_name = ? LIMIT 1`, [req.body.district]);
        if (drows.length > 0) district_id = drows[0].id;
      }
    }
    beneficiaries = beneficiaries || req.body.beneficiaries;
    funds_allocated = funds_allocated || req.body.fundsAllocated;
    funds_used = funds_used || req.body.fundsUsed;
    completion_rate = completion_rate || req.body.completionRate;
    date = date || req.body.date;

    const sql = `
      UPDATE scheme_metrics
      SET scheme_id=?, district_id=?, date=?, beneficiaries=?, funds_allocated=?, funds_used=?, completion_rate=?
      WHERE id=?
    `;
    const [result] = await pool.query(sql, [
      scheme_id,
      district_id,
      date,
      beneficiaries,
      funds_allocated,
      funds_used,
      completion_rate,
      id,
    ]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Metrics record not found' });
    }
    res.json({ id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteMetrics = async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `DELETE FROM scheme_metrics WHERE id = ?`;
    const [result] = await pool.query(sql, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Metrics record not found' });
    }
    res.json({ message: 'Metrics deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// list metrics for admin UI
exports.listMetrics = async (req, res) => {
  try {
    const sql = `
      SELECT sm.id, sch.scheme_name, d.district_name, sm.beneficiaries, sm.funds_allocated, sm.funds_used, sm.completion_rate, sm.date
      FROM scheme_metrics sm
      JOIN schemes sch ON sm.scheme_id = sch.id
      JOIN districts d ON sm.district_id = d.id
      ORDER BY sm.date DESC
    `;
    const [rows] = await pool.query(sql);
    const formatted = rows.map(r => ({
      id: r.id,
      schemeName: r.scheme_name,
      district: r.district_name,
      beneficiaries: Number(r.beneficiaries),
      fundsAllocated: Number(r.funds_allocated),
      fundsUsed: Number(r.funds_used),
      completionRate: parseFloat(r.completion_rate),
      date: r.date,
    }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
