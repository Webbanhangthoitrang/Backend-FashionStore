// server.js
const app = require('./app');
const db = require('./config/database');
const logger = require('./utils/logger');
const os = require('os');
const ngrok = require('ngrok');

const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

// ==================== LẤY IP LAN ====================
const getLocalIP = () => {
  const interfaces = os.networkInterfaces();
  for (const name of Object.keys(interfaces)) {
    for (const iface of interfaces[name]) {
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return 'localhost';
};

// ==================== START SERVER ====================
const startServer = async () => {
  try {
    // Kiểm tra kết nối DB
    const connection = await db.getConnection();
    logger.info('✅ Database connected successfully');
    connection.release();

    // Chạy server
    app.listen(PORT, '0.0.0.0', async () => {
      const localIP = getLocalIP();
      logger.info(`🚀 Server running on http://localhost:${PORT}`);
      logger.info(`🚀 Server running on LAN: http://${localIP}:${PORT}`);
      logger.info(`📚 API Docs: http://${localIP}:${PORT}/api-docs`);
      logger.info(`🌍 Environment: ${NODE_ENV}`);

      // Chỉ bật ngrok khi ở development
      if (NODE_ENV === 'development') {
        try {
          const url = await ngrok.connect({
            addr: PORT,
            authtoken: process.env.NGROK_AUTHTOKEN || undefined,
          });
          logger.info(`🌐 Swagger public URL via ngrok: ${url}/api-docs`);
        } catch (err) {
          logger.error(`❌ Ngrok failed to start: ${err.message}`);
        }
      }
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// ==================== HANDLE EXIT ====================
process.on('SIGINT', async () => {
  try {
    if (NODE_ENV === 'development') {
      await ngrok.disconnect();
      await ngrok.kill();
      logger.info('🛑 Ngrok disconnected, server stopped');
    }
  } catch (err) {
    logger.error('❌ Error while disconnecting ngrok', err);
  } finally {
    process.exit(0);
  }
});

startServer();
