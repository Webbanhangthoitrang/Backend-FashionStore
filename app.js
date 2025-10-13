// app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger');
const errorHandler = require('./middleware/errorHandler');
const responseHelper = require('./utils/responseHelper');
const logger = require('./utils/logger');
const path = require('path');
const dbPool = require('./config/database');

require('dotenv').config();
require('express-async-errors');

const app = express();

// ==================== SECURITY & CORS ====================
app.set('trust proxy', 1); // trust proxy khi deploy

// app.use(helmet()); // bảo mật HTTP headers
app.use(
  helmet({
    contentSecurityPolicy: false, // tắt CSP để chạy frontend
  })
);

const rawOrigins = process.env.CORS_ALLOWED_ORIGINS || process.env.FRONTEND_URL || '';
const allowAllOrigins = !rawOrigins || rawOrigins === '*' || rawOrigins === 'true';
const allowedOrigins = allowAllOrigins
  ? []
  : rawOrigins
      .split(',')
      .map((origin) => origin && origin.trim())
      .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (allowAllOrigins || !origin) {
      return callback(null, true);
    }
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`Origin ${origin} not allowed by CORS`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'ngrok-skip-browser-warning'],
};

app.use(cors(corsOptions));

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (allowAllOrigins) {
    if (origin) {
      res.header('Access-Control-Allow-Origin', origin);
    } else {
      res.header('Access-Control-Allow-Origin', '*');
    }
  } else if (origin && allowedOrigins.includes(origin)) {
    res.header('Access-Control-Allow-Origin', origin);
  }
  res.header('Vary', 'Origin');
  res.header('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization, ngrok-skip-browser-warning');
  res.header('Access-Control-Allow-Credentials', 'true');

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  next();
});

// Cấu hình COOP/COEP nếu cần
app.use((req, res, next) => {
  res.header('Cross-Origin-Opener-Policy', 'same-origin');
  res.header('Cross-Origin-Embedder-Policy', 'unsafe-none');
  next();
});

// ==================== MIDDLEWARE ====================
app.use(compression()); // nén response
app.use(express.json({ limit: '10mb' })); // parse JSON
app.use(express.urlencoded({ extended: true, limit: '10mb' })); // parse form

// Handle invalid JSON payloads gracefully (BodyParserError)
app.use((err, req, res, next) => {
  if (err && err.type === 'entity.parse.failed') {
    return responseHelper.error(res, 'Invalid JSON payload', 400);
  }
  next(err);
});

// Logging
app.use(morgan('combined', { 
  stream: { write: message => logger.info(message.trim()) } 
}));

// ==================== RATE LIMITING ====================
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 phút
  max: 10000,
  message: { success: false, message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20, // Tăng từ 5 lên 20 để tránh block khi test
  message: { success: false, message: 'Too many authentication attempts, please try again later.' }
});

app.use('/api/', apiLimiter);
app.use('/api/auth/login', authLimiter); // Chỉ apply cho login, không apply cho register

// ==================== STATIC FILES ====================
app.use('/uploads', express.static('uploads'));
app.use(express.static(path.join(__dirname, 'public')));

// Favicon fallback to avoid 404 noise in logs
app.get('/favicon.ico', (req, res) => res.status(204).end());

// ==================== HEALTH CHECK ====================
app.get('/health', (req, res) => {
  responseHelper.success(res, {
    status: 'OK',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  }, 'Server is healthy');
});

// Optional DB debug endpoint (only when DEBUG_DB=1)
if (process.env.DEBUG_DB === '1') {
  logger.info('🔍 DEBUG_DB enabled: /__debug/db route is available');
  app.get('/__debug/db', async (req, res) => {
    try {
      const [dbNameRows] = await dbPool.query('SELECT DATABASE() AS db');
      const currentDb = dbNameRows && dbNameRows[0] ? dbNameRows[0].db : null;
      const [cols] = await dbPool.query('SHOW COLUMNS FROM users');
      const columns = cols.map(c => ({ field: c.Field, type: c.Type, null: c.Null, key: c.Key, default: c.Default }));
      const [checkCamel] = await dbPool.query("SELECT COUNT(*) AS c FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'createdAt'");
      const [checkSnake] = await dbPool.query("SELECT COUNT(*) AS c FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'users' AND COLUMN_NAME = 'created_at'");
      res.json({
        success: true,
        database: currentDb,
        usersColumns: columns,
        hasCreatedAtCamel: checkCamel[0].c > 0,
        hasCreatedAtSnake: checkSnake[0].c > 0
      });
    } catch (e) {
      res.status(500).json({ success: false, error: e.message });
    }
  });
}

// ==================== API DOCS ====================
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Xuất file swagger.json
app.get("/swagger.json", (req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.send(swaggerSpec);
});


// ==================== ROUTES ====================
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/products', require('./routes/products'));
app.use('/api/cart', require('./routes/cart'));
app.use('/api/orders', require('./routes/orders'));
app.use('/api/addresses', require('./routes/addresses'));
app.use('/api/notifications', require('./routes/notifications'));

// ==================== 404 HANDLER ====================
app.use('*', (req, res) => {
  responseHelper.error(res, `Route ${req.originalUrl} not found`, 404);
});

// ==================== GLOBAL ERROR HANDLER ====================
app.use(errorHandler);

module.exports = app;
