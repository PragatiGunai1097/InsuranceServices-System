require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const { testConnection } = require('./db');

const app  = express();
const PORT = process.env.PORT || 5001;

// ── Middleware ───────────────────────────────────────────────────
app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// ── Routes ───────────────────────────────────────────────────────
app.use('/api/dashboard', require('./routes/dashboard'));
app.use('/api/customers', require('./routes/customers'));
app.use('/api/policies',  require('./routes/policies'));
app.use('/api/claims',    require('./routes/claims'));
app.use('/api/agents',    require('./routes/agents'));
app.use('/api/catalog',   require('./routes/catalog'));
app.use('/api/coupons',   require('./routes/coupons'));

// ── Health check ─────────────────────────────────────────────────
app.get('/api/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date() }));

// ── 404 ──────────────────────────────────────────────────────────
app.use((_req, res) => res.status(404).json({ error: 'Not Found' }));

// ── Error handler ─────────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: err.message || 'Internal Server Error' });
});

// ── Start ─────────────────────────────────────────────────────────
(async () => {
  await testConnection();
  app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
})();
