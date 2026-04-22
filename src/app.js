const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const taskRoutes = require('./routes/task.routes');
const healthRoutes = require('./routes/health.routes');
const errorHandler = require('./middlewares/errorHandler');
const { metricsMiddleware, register } = require('./middlewares/metrics');

const app = express();

// Security & parsing middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Logging (skip in test)
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// Prometheus metrics middleware
app.use(metricsMiddleware);

// Routes
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Welcome to TaskFlow API',
    version: '1.0.0',
    endpoints: {
      tasks: '/api/tasks',
      health: '/health/live | /health/ready',
      metrics: '/metrics',
    },
  });
});

app.use('/api/tasks', taskRoutes);
app.use('/health', healthRoutes);

// Prometheus metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Route not found',
  });
});

// Error handler
app.use(errorHandler);

module.exports = app;