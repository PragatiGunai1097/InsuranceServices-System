const { Router } = require('express');
const { pool }   = require('../db');
const router     = Router();

// GET /api/catalog  — all catalog items, optionally filtered by ?type=home
router.get('/', async (req, res, next) => {
  try {
    const { type } = req.query;
    let sql = `SELECT * FROM policy_catalog WHERE is_active = 1`;
    const params = [];
    if (type && type !== 'all') { sql += ` AND type = ?`; params.push(type); }
    sql += ` ORDER BY sort_order ASC`;
    const [rows] = await pool.query(sql, params);
    res.json(rows.map(r => ({
      ...r,
      basic_features:    safeJson(r.basic_features),
      standard_features: safeJson(r.standard_features),
      premium_features:  safeJson(r.premium_features),
    })));
  } catch (err) { next(err); }
});

// GET /api/catalog/types  — distinct types with counts
router.get('/types', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT type, COUNT(*) AS count
      FROM policy_catalog WHERE is_active = 1
      GROUP BY type ORDER BY MIN(sort_order)
    `);
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/catalog/:id  — single catalog item
router.get('/:id', async (req, res, next) => {
  try {
    const [[row]] = await pool.query(`SELECT * FROM policy_catalog WHERE id = ? AND is_active = 1`, [req.params.id]);
    if (!row) return res.status(404).json({ error: 'Not found' });
    res.json({
      ...row,
      basic_features:    safeJson(row.basic_features),
      standard_features: safeJson(row.standard_features),
      premium_features:  safeJson(row.premium_features),
    });
  } catch (err) { next(err); }
});

function safeJson(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { return JSON.parse(v); } catch { return []; }
}

module.exports = router;
