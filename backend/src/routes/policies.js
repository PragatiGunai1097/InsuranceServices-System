const { Router } = require('express');
const { pool }   = require('../db');
const router     = Router();

// GET /api/policies
router.get('/', async (req, res, next) => {
  try {
    const { q='', type='all', status='all' } = req.query;
    let sql = `
      SELECT
        p.*,
        CONCAT(c.first_name,' ',c.last_name) AS customer_name,
        c.avatar AS customer_avatar, c.avatar_color AS customer_avatar_color,
        a.name AS agent_name,
        COUNT(cl.id) AS claim_count
      FROM policies p
      JOIN customers c ON p.customer_id = c.id
      JOIN agents    a ON p.agent_id    = a.id
      LEFT JOIN claims cl ON cl.policy_id = p.id
    `;
    const params = [];
    const where  = [];
    if (q) {
      where.push(`(p.sub_type LIKE ? OR p.id LIKE ? OR CONCAT(c.first_name,' ',c.last_name) LIKE ?)`);
      params.push(`%${q}%`,`%${q}%`,`%${q}%`);
    }
    if (type   !== 'all') { where.push(`p.type = ?`);   params.push(type);   }
    if (status !== 'all') { where.push(`p.status = ?`); params.push(status); }
    if (where.length) sql += ` WHERE ` + where.join(' AND ');
    sql += ` GROUP BY p.id ORDER BY p.start_date DESC`;
    const [rows] = await pool.query(sql, params);
    res.json(rows.map(r => ({ ...r, coverage_details: safeJson(r.coverage_details) })));
  } catch (err) { next(err); }
});

// GET /api/policies/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [[policy]] = await pool.query(`
      SELECT p.*,
        CONCAT(c.first_name,' ',c.last_name) AS customer_name,
        a.name AS agent_name
      FROM policies p
      JOIN customers c ON p.customer_id = c.id
      JOIN agents    a ON p.agent_id    = a.id
      WHERE p.id = ?`, [req.params.id]);
    if (!policy) return res.status(404).json({ error: 'Policy not found' });

    const [claims] = await pool.query(`
      SELECT cl.*, a.name AS adjuster_name
      FROM claims cl
      LEFT JOIN agents a ON cl.adjuster_id = a.id
      WHERE cl.policy_id = ?
      ORDER BY cl.date_filed DESC`, [req.params.id]);

    res.json({ ...policy, coverage_details: safeJson(policy.coverage_details), claims });
  } catch (err) { next(err); }
});

// POST /api/policies
router.post('/', async (req, res, next) => {
  try {
    const {
      customer_id, agent_id, type, sub_type, icon, coverage,
      start_date, end_date, premium, deductible, coverage_amount,
      description, coverage_details
    } = req.body;
    const id = 'P' + Date.now().toString().slice(-6);
    await pool.query(`
      INSERT INTO policies
        (id,customer_id,agent_id,type,sub_type,icon,coverage,start_date,end_date,
         premium,deductible,coverage_amount,status,description,coverage_details)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,'active',?,?)`,
      [id,customer_id,agent_id,type,sub_type,icon||'📋',coverage,start_date,end_date,
       premium,deductible||0,coverage_amount,description||'',
       JSON.stringify(coverage_details||{})]);
    const [[newPol]] = await pool.query(`SELECT * FROM policies WHERE id = ?`, [id]);
    res.status(201).json({ ...newPol, coverage_details: safeJson(newPol.coverage_details) });
  } catch (err) { next(err); }
});

// PUT /api/policies/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, premium, coverage, end_date, description } = req.body;
    await pool.query(`
      UPDATE policies SET status=?, premium=?, coverage=?, end_date=?, description=?
      WHERE id=?`, [status,premium,coverage,end_date,description,id]);
    const [[updated]] = await pool.query(`SELECT * FROM policies WHERE id = ?`, [id]);
    res.json({ ...updated, coverage_details: safeJson(updated.coverage_details) });
  } catch (err) { next(err); }
});

function safeJson(v) {
  if (!v) return {};
  if (typeof v === 'object') return v;
  try { return JSON.parse(v); } catch { return {}; }
}

module.exports = router;
