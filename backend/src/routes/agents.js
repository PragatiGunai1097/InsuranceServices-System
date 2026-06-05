const { Router } = require('express');
const { pool }   = require('../db');
const router     = Router();

// GET /api/agents
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`SELECT * FROM agents ORDER BY name`);
    res.json(rows);
  } catch (err) { next(err); }
});

// GET /api/agents/:id
router.get('/:id', async (req, res, next) => {
  try {
    const [[agent]] = await pool.query(`SELECT * FROM agents WHERE id = ?`, [req.params.id]);
    if (!agent) return res.status(404).json({ error: 'Agent not found' });
    const [policies] = await pool.query(`
      SELECT p.*, CONCAT(c.first_name,' ',c.last_name) AS customer_name
      FROM policies p JOIN customers c ON p.customer_id = c.id
      WHERE p.agent_id = ? AND p.status = 'active'`, [req.params.id]);
    const [claims] = await pool.query(`
      SELECT cl.*, CONCAT(c.first_name,' ',c.last_name) AS customer_name
      FROM claims cl JOIN customers c ON cl.customer_id = c.id
      WHERE cl.adjuster_id = ? AND cl.status IN ('pending','under_review')`, [req.params.id]);
    res.json({ ...agent, policies, claims });
  } catch (err) { next(err); }
});

module.exports = router;
