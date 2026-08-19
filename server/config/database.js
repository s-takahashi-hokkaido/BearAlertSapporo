const { Sequelize } = require('sequelize');
require('dotenv').config();

let sequelize;
let useDummyData = false;

// Try to connect to database, fallback to dummy data if fails
try {
  // Initialize Sequelize
  sequelize = new Sequelize(
    process.env.DB_NAME || 'bear_alert',
    process.env.DB_USER || 'postgres',
    process.env.DB_PASSWORD || '',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      dialect: 'postgres',
      logging: process.env.NODE_ENV === 'development' ? console.log : false,
      pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    }
  );

  // Test connection
  sequelize
    .authenticate()
    .then(() => {
      console.log('✅ Database connection established successfully');
      useDummyData = false;
    })
    .catch((err) => {
      console.warn('⚠️  Unable to connect to the database, using dummy data mode');
      console.warn('Error:', err.message);
      useDummyData = true;
      
      // Initialize dummy data
      const { initializeDummyData } = require('./dummyData');
      initializeDummyData();
    });
} catch (error) {
  console.warn('⚠️  Database initialization failed, using dummy data mode');
  console.warn('Error:', error.message);
  useDummyData = true;
  
  // Initialize dummy data
  const { initializeDummyData } = require('./dummyData');
  initializeDummyData();
}

// Import models (only used if database is available)
let User, Sighting, Notification, WatchLocation;

if (sequelize && !useDummyData) {
  try {
    User = require('../models/User')(sequelize);
    Sighting = require('../models/Sighting')(sequelize);
    Notification = require('../models/Notification')(sequelize);
    WatchLocation = require('../models/WatchLocation')(sequelize);

    // Define relationships
    User.hasMany(Sighting, { foreignKey: 'userId', as: 'sightings' });
    Sighting.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
    Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    User.hasMany(WatchLocation, { foreignKey: 'userId', as: 'watchLocations' });
    WatchLocation.belongsTo(User, { foreignKey: 'userId', as: 'user' });

    Sighting.hasMany(Notification, { foreignKey: 'sightingId', as: 'notifications' });
    Notification.belongsTo(Sighting, { foreignKey: 'sightingId', as: 'sighting' });
  } catch (error) {
    console.warn('⚠️  Model initialization failed, using dummy data mode');
    console.warn('Error:', error.message);
    useDummyData = true;
    
    // Initialize dummy data
    const { initializeDummyData } = require('./dummyData');
    initializeDummyData();
  }
}

const isUsingDummyData = () => useDummyData;

module.exports = {
  sequelize,
  User,
  Sighting,
  Notification,
  WatchLocation,
  isUsingDummyData,
};
