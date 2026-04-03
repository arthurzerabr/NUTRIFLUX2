require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const morgan = require('morgan');
const { rateLimit } = require('express-rate-limit');

const authRoutes = require('./routes/auth');
const profileRoutes = require('./routes/profile');
const aiRoutes = require('./routes/ai');
const mealsRoutes = require('./routes/meals');
const stripeRoutes = require('./routes/stripe');
const goalsRoutes = require('./routes/goals');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── SEGURANÇA ────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// Webhook do Stripe precisa do body raw
app.use('/api/stripe/webhook', express.raw({ type: 'application/json' }));
app.use(express.json({ limit: '10mb' }));

// ─── LOGS ─────────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ─── RATE LIMIT GLOBAL ────────────────────────────────────
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: { error: 'Muitas requisições. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', limiter);

// ─── HEALTHCHECK ──────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'NutriFlux API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ─── ROTAS ────────────────────────────────────────────────
app.use('/api/auth',    authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/ai',      aiRoutes);
app.use('/api/meals',   mealsRoutes);
app.use('/api/stripe',  stripeRoutes);
app.use('/api/goals',   goalsRoutes);

// 404
app.use((req, res) => {
  res.status(404).json({ error: `Rota ${req.method} ${req.path} não encontrada` });
});

// ─── TRATAMENTO DE ERROS ──────────────────────────────────
app.use(errorHandler);

// ─── START ────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════╗
  ║       NutriFlux API - v1.0.0         ║
  ║  Rodando em http://localhost:${PORT}   ║
  ║  Ambiente: ${process.env.NODE_ENV || 'development'}             ║
  ╚══════════════════════════════════════╝
  `);
});

module.exports = app;
