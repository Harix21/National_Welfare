const pool = require('../config/db');

exports.getStates = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT state_name FROM states');
    res.json(rows.map(r => r.state_name));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getDistricts = async (req, res) => {
  try {
    const { state } = req.query;
    let sql = `SELECT d.district_name FROM districts d JOIN states s ON d.state_id = s.id`;
    const params = [];
    if (state) {
      sql += ' WHERE s.state_name = ?';
      params.push(state);
    }
    const [rows] = await pool.query(sql, params);
    res.json(rows.map(r => r.district_name));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.getSchemes = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT scheme_name FROM schemes');
    res.json(rows.map(r => r.scheme_name));
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
