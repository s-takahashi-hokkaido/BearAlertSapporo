const express = require('express');
const cors = require('cors');
const http = require('http');
require('dotenv').config();

const { connectMongoDB } = require('./config/database');
const WebSocketServer = require('./websocket/websocketServer');

// Import routes
const authRoutes = require('./routes/authRoutes');
const sightingRoutes = require('./routes/sightingRoutes');
const userRoutes = require('./routes/userRoutes');
const educationRoutes = require('./routes/educationRoutes');

const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/sightings', sightingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/education', educationRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    message: 'Bear Alert Sapporo API',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      sightings: '/api/sightings',
      users: '/api/users',
      education: '/api/education',
    },
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined,
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Initialize WebSocket server
const wsServer = new WebSocketServer(server);
app.set('wsServer', wsServer);

// Connect to MongoDB and start server
connectMongoDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Bear Alert API server running on port ${PORT}`);
      console.log(`WebSocket server is ready`);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});

module.exports = { app, server };

