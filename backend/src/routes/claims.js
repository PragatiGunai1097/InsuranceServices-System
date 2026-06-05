const { Router } = require('express');
const { pool }   = require('../db');
const router     = Router();

// GET /api/claims
router.get('/', async (req, res, next) => {
  try {
    const { q='', status='all', priority='all' } = req.query;
    let sql = `
      SELECT
        cl.*,
        CONCAT(c.first_name,' ',c.last_name) AS customer_name,
        c.avatar AS customer_avatar, c.avatar_color AS customer_avatar_color,
        p.sub_type AS policy_type, p.icon AS policy_icon, p.type AS policy_category,
        a.name AS adjuster_name
      FROM claims cl
      JOIN customers c ON cl.customer_id = c.id
      JOIN policies  p ON cl.policy_id   = p.id
      LEFT JOIN agents a ON cl.adjuster_id = a.id
    `;
    const params = [];
    const where  = [];
    if (q) {
      where.push(`(cl.id LIKE ? OR cl.type LIKE ? OR CONCAT(c.first_name,' ',c.last_name) LIKE ? OR cl.description LIKE ?)`);
      params.push(`%${q}%`,`%${q}%`,`%${q}%`,`%${q}%`);
    }
    if (status   !== 'all') { where.push(`cl.status = ?`);   params.push(status);   }
    if (priority !== 'all') { where.push(`cl.priority = ?`); params.push(priority); }
    if (where.length) sql += ` WHERE ` + where.join(' AND ');
    sql += ` ORDER BY cl.date_filed DESC`;
    const [rows] = await pool.query(sql, params);
    res.json(rows.map(r => ({ ...r, documents: safeJson(r.documents) })));
  } catch (err) { next(err); }
});

// GET /api/claims/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [[claim]] = await pool.query(`
      SELECT
        cl.*,
        CONCAT(c.first_name,' ',c.last_name) AS customer_name,
        c.avatar AS customer_avatar, c.avatar_color AS customer_avatar_color,
        p.sub_type AS policy_type, p.icon AS policy_icon,
        a.name AS adjuster_name, a.email AS adjuster_email
      FROM claims cl
      JOIN customers c ON cl.customer_id = c.id
      JOIN policies  p ON cl.policy_id   = p.id
      LEFT JOIN agents a ON cl.adjuster_id = a.id
      WHERE cl.id = ?`, [req.params.id]);
    if (!claim) return res.status(404).json({ error: 'Claim not found' });
    res.json({ ...claim, documents: safeJson(claim.documents) });
  } catch (err) { next(err); }
});

// POST /api/claims
router.post('/', async (req, res, next) => {
  try {
    const {
      policy_id, customer_id, type, description,
      date_of_loss, amount, priority, adjuster_id
    } = req.body;
    const id = 'CL' + Date.now().toString().slice(-6);
    await pool.query(`
      INSERT INTO claims
        (id,policy_id,customer_id,type,description,date_of_loss,date_filed,
         amount,status,adjuster_id,priority,notes,documents)
      VALUES (?,?,?,?,?,?,CURDATE(),?,'pending',?,?,'New claim filed. Pending assignment.','[]')`,
      [id,policy_id,customer_id,type,description,date_of_loss,amount||0,
       adjuster_id||'AG001',priority||'medium']);
    const [[newClaim]] = await pool.query(`SELECT * FROM claims WHERE id = ?`, [id]);
    res.status(201).json({ ...newClaim, documents: [] });
  } catch (err) { next(err); }
});

// PUT /api/claims/:id  (update status, approved_amount, notes)
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, approved_amount, notes, priority, adjuster_id } = req.body;
    await pool.query(`
      UPDATE claims SET status=?, approved_amount=?, notes=?, priority=?, adjuster_id=?
      WHERE id=?`,
      [status, approved_amount ?? null, notes, priority, adjuster_id, id]);
    const [[updated]] = await pool.query(`SELECT * FROM claims WHERE id = ?`, [id]);
    res.json({ ...updated, documents: safeJson(updated.documents) });
  } catch (err) { next(err); }
});

function safeJson(v) {
  if (!v) return [];
  if (Array.isArray(v)) return v;
  try { return JSON.parse(v); } catch { return []; }
}

module.exports = router;
