const { Router } = require('express');
const { pool }   = require('../db');
const router     = Router();

// GET /api/dashboard/stats
router.get('/stats', async (_req, res, next) => {
  try {
    const [[{ customers }]] = await pool.query(`SELECT COUNT(*) AS customers FROM customers WHERE status = 'active'`);
    const [[{ policies }]]  = await pool.query(`SELECT COUNT(*) AS policies  FROM policies  WHERE status = 'active'`);
    const [[{ claims }]]    = await pool.query(`SELECT COUNT(*) AS claims    FROM claims    WHERE status IN ('pending','under_review')`);
    const [[{ revenue }]]   = await pool.query(`SELECT COALESCE(SUM(premium),0) AS revenue FROM policies WHERE status = 'active'`);
    res.json({ customers, policies, claims, monthlyRevenue: parseFloat(revenue) });
  } catch (err) { next(err); }
});

// GET /api/dashboard/recent-claims
router.get('/recent-claims', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        cl.id, cl.type, cl.status, cl.priority, cl.amount, cl.date_filed,
        CONCAT(c.first_name,' ',c.last_name) AS customer_name,
        c.avatar, c.avatar_color,
        p.sub_type AS policy_type, p.icon AS policy_icon
      FROM claims cl
      JOIN customers c ON cl.customer_id = c.id
      JOIN policies  p ON cl.policy_id   = p.id
      ORDER BY cl.date_filed DESC
      LIMIT 6
    `);
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/dashboard/expiring-policies
router.get('/expiring-policies', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT
        p.id, p.sub_type, p.icon, p.end_date, p.premium,
        DATEDIFF(p.end_date, CURDATE()) AS days_left,
        CONCAT(c.first_name,' ',c.last_name) AS customer_name
      FROM policies p
      JOIN customers c ON p.customer_id = c.id
      WHERE p.status = 'active'
        AND p.end_date BETWEEN CURDATE() AND DATE_ADD(CURDATE(), INTERVAL 90 DAY)
      ORDER BY p.end_date ASC
      LIMIT 6
    `);
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/dashboard/policy-breakdown
router.get('/policy-breakdown', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT type, COUNT(*) AS count
      FROM policies
      GROUP BY type
      ORDER BY count DESC
    `);
    res.json(rows);
  } catch (err) { next(err); }
});

module.exports = router;
