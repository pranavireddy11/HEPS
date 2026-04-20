const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// ─── Middleware ──────────────────────────────────────
app.use(cors());
app.use(express.json({ limit: '1mb' })); // Limit request body size for security

// Simple request logger
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl} → ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// ─── In-memory Rate Limiter (no extra dependency) ───
const rateLimitMap = new Map();
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const RATE_LIMIT_MAX = 30; // 30 requests per minute per IP

const rateLimiter = (req, res, next) => {
  const ip = req.ip || req.connection.remoteAddress;
  const now = Date.now();

  if (!rateLimitMap.has(ip)) {
    rateLimitMap.set(ip, []);
  }

  const timestamps = rateLimitMap.get(ip).filter(t => now - t < RATE_LIMIT_WINDOW_MS);
  
  if (timestamps.length >= RATE_LIMIT_MAX) {
    return res.status(429).json({ 
      error: 'Too many requests', 
      message: 'Rate limit exceeded. Please wait before trying again.',
      retryAfterMs: RATE_LIMIT_WINDOW_MS - (now - timestamps[0])
    });
  }

  timestamps.push(now);
  rateLimitMap.set(ip, timestamps);
  next();
};

// Apply rate limiter to AI routes only (most expensive)
app.use('/api/ai', rateLimiter);

// ─── Health check ────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    message: 'HEPS Backend is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// ─── Mount Routes ────────────────────────────────────
const authRoutes = require('./routes/auth');
const childrenRoutes = require('./routes/children');
const mealsRoutes = require('./routes/meals');
const appointmentsRoutes = require('./routes/appointments');
const aiRoutes = require('./routes/ai');

app.use('/api/auth', authRoutes);
app.use('/api/children', childrenRoutes);
app.use('/api/meals', mealsRoutes);
app.use('/api/appointments', appointmentsRoutes);
app.use('/api/ai', aiRoutes);

// ─── 404 handler ─────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// ─── Global error handler ────────────────────────────
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${err.stack}`);
  res.status(500).json({ 
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'production' ? 'Something went wrong' : err.message
  });
});

// ─── Start Server ────────────────────────────────────
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 HEPS Backend running on port ${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
  console.log(`🤖 AI endpoints: http://localhost:${PORT}/api/ai/*`);
});
