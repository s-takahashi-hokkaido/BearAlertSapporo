const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { createServer } = require('http');
const { Server } = require('socket.io');
const path = require('path');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth');
const sightingRoutes = require('./routes/sightings');
const userRoutes = require('./routes/users');
const notificationRoutes = require('./routes/notifications');

// Import database
const db = require('./config/database');

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST']
  }
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (uploads)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  // Join room for location-based updates
  socket.on('join-location', (location) => {
    socket.join(`location-${location}`);
    console.log(`Client ${socket.id} joined location: ${location}`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Make io accessible to routes
app.set('io', io);

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/sightings', sightingRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Bear Alert Sapporo API is running' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    error: {
      message: err.message || 'Internal Server Error',
      status: err.status || 500
    }
  });
});

// Database sync and server start
const PORT = process.env.PORT || 5000;

// Check if using dummy data
if (db.isUsingDummyData()) {
  console.log('🔧 Running in DUMMY DATA mode (no database required)');
  console.log('💡 Login credentials:');
  console.log('   Email: test@example.com');
  console.log('   Password: test123456');
  
  httpServer.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`Mode: DUMMY DATA (no database connection)`);
  });
} else if (db.sequelize) {
  db.sequelize.sync({ alter: true })
    .then(() => {
      console.log('✅ Database synchronized');
      httpServer.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT}`);
        console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
        console.log(`Mode: DATABASE CONNECTED`);
      });
    })
    .catch((err) => {
      console.error('❌ Failed to sync database:', err);
      console.log('Falling back to dummy data mode...');
      
      // Fallback to dummy data
      const { initializeDummyData } = require('./config/dummyData');
      initializeDummyData();
      
      httpServer.listen(PORT, () => {
        console.log(`✅ Server running on port ${PORT} (DUMMY DATA mode)`);
      });
    });
} else {
  httpServer.listen(PORT, () => {
    console.log(`✅ Server running on port ${PORT} (DUMMY DATA mode)`);
  });
}

module.exports = { app, io };

