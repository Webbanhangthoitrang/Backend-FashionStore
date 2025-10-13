const mysql = require('mysql2/promise');
const logger = require('../utils/logger');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'fashion_db',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  charset: 'utf8mb4',
  timezone: '+00:00'
});

// Kiểm tra kết nối khi khởi tạo
(async () => {
  try {
    const connection = await pool.getConnection();
    logger.info('✅ Database connected successfully');
    connection.release();
  } catch (err) {
    logger.error('❌ Unable to connect to the database:', err.message);
  }
})();

// Xử lý sự kiện pool
pool.on('connection', (connection) => {
  logger.info(`🔗 MySQL connection established [id=${connection.threadId}]`);
});

pool.on('error', (err) => {
  logger.error('❌ MySQL pool error:', err);
  if (err.code === 'PROTOCOL_CONNECTION_LOST') {
    logger.error('⚠️ Database connection was closed.');
  }
  if (err.code === 'ER_CON_COUNT_ERROR') {
    logger.error('⚠️ Database has too many connections.');
  }
  if (err.code === 'ECONNREFUSED') {
    logger.error('⚠️ Database connection was refused.');
  }
});

module.exports = pool;
