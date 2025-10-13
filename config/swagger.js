const swaggerJSDoc = require('swagger-jsdoc');

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Fashion E-commerce API',
      version: '1.0.0',
      description: 'API documentation for the Fashion E-commerce project'
    },
    servers: [
      { url: `http://localhost:${process.env.PORT || 5000}` }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: ['./routes/*.js'], // nơi Swagger đọc JSDoc từ các routes
};

const swaggerSpec = swaggerJSDoc(options);
module.exports = swaggerSpec;
