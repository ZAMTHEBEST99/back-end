// server/index.js
const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');
const morgan = require('morgan');
const { notFound, errorHandler } = require('./middleware/error');
const connectDB = require('../config/db');

dotenv.config();
connectDB();

const app = express();

app.use(helmet());
app.use(morgan('dev'));
app.use(express.json({ limit: '5mb' }));
app.use(cookieParser());

// CORS multi-origines
const origins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map(s => s.trim())
  .filter(Boolean);
app.use(cors({ origin: origins.length ? origins : true, credentials: true }));

// Health
app.get('/', (req, res) => res.json({ ok: true, name: 'Event Manager API (MongoDB)' }));
app.get('/api', (req, res) => res.json({ ok: true, name: 'Event Manager API (MongoDB)' }));
app.get('/api/health', (req, res) => res.json({ ok: true, name: 'Event Manager API (MongoDB)' }));

// Routes (wrap try/catch pour éviter le crash)
try {
  console.log('→ Mount /api/auth');
  app.use('/api/auth', require('./routes/auth'));
} catch (e) {
  console.error('! /api/auth non monté :', e.message);
}

try {
  console.log('→ Mount /api/events');
  app.use('/api/events', require('./routes/events'));
} catch (e) {
  console.error('! /api/events non monté :', e.message);
}

try {
  console.log('→ Mount /api/reservations');
  app.use('/api/reservations', require('./routes/reservations'));
} catch (e) {
  console.error('! /api/reservations non monté :', e.message);
}

// ⚠️ Laisse désactivé tant que payments n’est pas migré Mongoose
// try {
//   console.log('→ Mount /api/payments');
//   app.use('/api/payments', require('./routes/payments'));
// } catch (e) {
//   console.error('! /api/payments non monté :', e.message);
// }

// 404 + erreurs
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ API up on http://localhost:${PORT}`));
