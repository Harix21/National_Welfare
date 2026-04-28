const pool = require('../config/db');

exports.createScheme = async (req, res) => {
  try {
    // accept either { scheme_name, ministry, description } or frontend-friendly { name, category, description }
    const scheme_name = req.body.scheme_name || req.body.name;
    const ministry = req.body.ministry || req.body.category;
    const description = req.body.description || '';
    const sql = `INSERT INTO schemes (scheme_name, ministry, description) VALUES (?, ?, ?)`;
    const [result] = await pool.query(sql, [scheme_name, ministry, description]);
    res.status(201).json({ id: result.insertId, name: scheme_name, category: ministry, description });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.updateScheme = async (req, res) => {
  try {
    const { id } = req.params;
    // accept either backend or frontend field names
    const scheme_name = req.body.scheme_name || req.body.name;
    const ministry = req.body.ministry || req.body.category;
    const description = req.body.description || '';
    const sql = `UPDATE schemes SET scheme_name=?, ministry=?, description=? WHERE id=?`;
    const [result] = await pool.query(sql, [scheme_name, ministry, description, id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Scheme not found' });
    }
    res.json({ id, name: scheme_name, category: ministry, description });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

exports.deleteScheme = async (req, res) => {
  try {
    const { id } = req.params;
    const sql = `DELETE FROM schemes WHERE id = ?`;
    const [result] = await pool.query(sql, [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Scheme not found' });
    }
    res.json({ message: 'Scheme deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

// list schemes for admin frontend
exports.listSchemes = async (req, res) => {
  try {
    const sql = `SELECT id, scheme_name, ministry, description FROM schemes`;
    const [rows] = await pool.query(sql);
    const formatted = rows.map(r => ({ id: r.id, name: r.scheme_name, description: r.description, category: r.ministry }));
    res.json(formatted);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};
