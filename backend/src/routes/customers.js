const { Router } = require('express');
const { pool }   = require('../db');
const router     = Router();

// GET /api/customers
router.get('/', async (req, res, next) => {
  try {
    const q      = req.query.q      || '';
    const status = req.query.status || 'all';
    let sql = `
      SELECT
        c.*,
        COUNT(DISTINCT p.id)  AS policy_count,
        COUNT(DISTINCT cl.id) AS claim_count,
        COALESCE(SUM(CASE WHEN p.status='active' THEN p.premium ELSE 0 END),0) AS monthly_premium
      FROM customers c
      LEFT JOIN policies p  ON p.customer_id = c.id
      LEFT JOIN claims   cl ON cl.customer_id = c.id
    `;
    const params = [];
    const where  = [];
    if (q) {
      where.push(`(c.first_name LIKE ? OR c.last_name LIKE ? OR c.email LIKE ? OR c.occupation LIKE ?)`);
      params.push(`%${q}%`,`%${q}%`,`%${q}%`,`%${q}%`);
    }
    if (status !== 'all') { where.push(`c.status = ?`); params.push(status); }
    if (where.length) sql += ` WHERE ` + where.join(' AND ');
    sql += ` GROUP BY c.id ORDER BY c.join_date DESC`;
    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/customers/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const [[customer]] = await pool.query(`SELECT * FROM customers WHERE id = ?`, [id]);
    if (!customer) return res.status(404).json({ error: 'Customer not found' });

    const [policies] = await pool.query(`
      SELECT p.*, a.name AS agent_name
      FROM policies p
      LEFT JOIN agents a ON p.agent_id = a.id
      WHERE p.customer_id = ?
      ORDER BY p.start_date DESC`, [id]);

    const [claims] = await pool.query(`
      SELECT cl.*, p.sub_type AS policy_type, p.icon AS policy_icon
      FROM claims cl
      JOIN policies p ON cl.policy_id = p.id
      WHERE cl.customer_id = ?
      ORDER BY cl.date_filed DESC`, [id]);

    res.json({ ...customer, policies, claims });
  } catch (err) { next(err); }
});

// POST /api/customers
router.post('/', async (req, res, next) => {
  try {
    const { first_name, last_name, email, phone, dob, gender, address,
            ssn, occupation, annual_income, status } = req.body;
    const id = 'C' + Date.now().toString().slice(-6);
    const initials = (first_name[0] + last_name[0]).toUpperCase();
    const colors = ['#1235e1','#f57f00','#16a34a','#9333ea','#dc2626','#0891b2','#db2777','#4338ca','#b45309','#0f172a'];
    const avatar_color = colors[Math.floor(Math.random() * colors.length)];
    await pool.query(`
      INSERT INTO customers
        (id,first_name,last_name,email,phone,dob,gender,address,ssn,occupation,annual_income,join_date,status,avatar,avatar_color)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,CURDATE(),?,?,?)`,
      [id,first_name,last_name,email,phone,dob,gender,address,ssn||'***-**-0000',
       occupation,annual_income||0,status||'active',initials,avatar_color]);
    const [[newCust]] = await pool.query(`SELECT * FROM customers WHERE id = ?`, [id]);
    res.status(201).json(newCust);
  } catch (err) { next(err); }
});

// PUT /api/customers/:id
router.put('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { first_name, last_name, email, phone, dob, gender,
            address, occupation, annual_income, status } = req.body;
    await pool.query(`
      UPDATE customers SET
        first_name=?,last_name=?,email=?,phone=?,dob=?,gender=?,
        address=?,occupation=?,annual_income=?,status=?
      WHERE id=?`,
      [first_name,last_name,email,phone,dob,gender,address,occupation,annual_income,status,id]);
    const [[updated]] = await pool.query(`SELECT * FROM customers WHERE id = ?`, [id]);
    res.json(updated);
  } catch (err) { next(err); }
});

// DELETE /api/customers/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    await pool.query(`DELETE FROM customers WHERE id = ?`, [id]);
    res.json({ message: 'Customer deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
