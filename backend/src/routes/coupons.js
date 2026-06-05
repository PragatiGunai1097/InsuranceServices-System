const { Router } = require('express');
const { pool }   = require('../db');
const router     = Router();

// GET /api/coupons  — list all active, non-expired coupons (public)
router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.query(`
      SELECT id, code, description, discount_pct, min_policies, valid_until
      FROM coupons
      WHERE is_active = 1
        AND valid_from  <= CURDATE()
        AND valid_until >= CURDATE()
        AND (usage_limit IS NULL OR usage_count < usage_limit)
      ORDER BY discount_pct DESC
    `);
    res.json(rows);
  } catch (err) { next(err); }
});

// POST /api/coupons/validate
// Body: { code: "SAVE10", policy_count: 2 }
router.post('/validate', async (req, res, next) => {
  try {
    const { code, policy_count = 1 } = req.body;
    if (!code) return res.status(400).json({ valid: false, message: 'No code provided.' });

    const [[coupon]] = await pool.query(`
      SELECT * FROM coupons
      WHERE code = ?
        AND is_active = 1
        AND valid_from  <= CURDATE()
        AND valid_until >= CURDATE()
    `, [code.trim().toUpperCase()]);

    if (!coupon) return res.json({ valid: false, message: 'Invalid or expired coupon code.' });

    if (coupon.usage_limit && coupon.usage_count >= coupon.usage_limit)
      return res.json({ valid: false, message: 'This coupon has reached its usage limit.' });

    if (policy_count < coupon.min_policies)
      return res.json({
        valid: false,
        message: `This coupon requires at least ${coupon.min_policies} polic${coupon.min_policies > 1 ? 'ies' : 'y'} in your quote.`
      });

    res.json({
      valid:        true,
      code:         coupon.code,
      description:  coupon.description,
      discount_pct: coupon.discount_pct,
      message:      `✅ ${coupon.description} (${coupon.discount_pct}% off) applied!`
    });
  } catch (err) { next(err); }
});

// POST /api/coupons/redeem  — increment usage count after purchase
router.post('/redeem', async (req, res, next) => {
  try {
    const { code } = req.body;
    await pool.query(`UPDATE coupons SET usage_count = usage_count + 1 WHERE code = ?`, [code]);
    res.json({ success: true });
  } catch (err) { next(err); }
});

module.exports = router;
