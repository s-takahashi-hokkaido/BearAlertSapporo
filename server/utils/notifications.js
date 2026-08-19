/**
 * Notification utility functions
 */

const { Notification, User, WatchLocation, isUsingDummyData } = require('../config/database');
const { storage, generateId } = require('../config/dummyData');

/**
 * Calculate distance between two points using Haversine formula
 * @param {number} lat1 - Latitude of point 1
 * @param {number} lon1 - Longitude of point 1
 * @param {number} lat2 - Latitude of point 2
 * @param {number} lon2 - Longitude of point 2
 * @returns {number} Distance in meters
 */
const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
};

/**
 * Send notifications to nearby users
 * @param {Object} sighting - Sighting object
 * @param {Object} io - Socket.IO instance
 */
const notifyNearbyUsers = async (sighting, io) => {
  try {
    const warningLabels = {
      low: '注意',
      medium: '警戒',
      high: '危険'
    };

    if (isUsingDummyData()) {
      // Dummy data mode
      const users = storage.users.filter(u => u.notificationEnabled);

      for (const user of users) {
        const watchLocations = storage.watchLocations.filter(
          w => w.userId === user.id && w.alertEnabled
        );

        for (const location of watchLocations) {
          const distance = calculateDistance(
            parseFloat(sighting.latitude),
            parseFloat(sighting.longitude),
            parseFloat(location.latitude),
            parseFloat(location.longitude)
          );

          if (distance <= location.radius) {
            const notification = {
              id: generateId(),
              userId: user.id,
              sightingId: sighting.id,
              title: `【${warningLabels[sighting.warningLevel]}】${location.name}周辺でヒグマ目撃`,
              message: `${location.name}から約${Math.round(distance)}m地点でヒグマが目撃されました。注意してください。`,
              type: 'sighting_alert',
              priority: sighting.warningLevel,
              latitude: sighting.latitude,
              longitude: sighting.longitude,
              distance: Math.round(distance),
              isRead: false,
              createdAt: new Date(),
              updatedAt: new Date(),
            };

            storage.notifications.unshift(notification);

            // Send real-time notification via Socket.IO
            if (io) {
              io.to(`user-${user.id}`).emit('notification', notification);
            }
          }
        }
      }
      return;
    }

    // Database mode
    const users = await User.findAll({
      where: {
        notificationEnabled: true
      }
    });

    for (const user of users) {
      const watchLocations = await WatchLocation.findAll({
        where: {
          userId: user.id,
          alertEnabled: true
        }
      });

      for (const location of watchLocations) {
        const distance = calculateDistance(
          parseFloat(sighting.latitude),
          parseFloat(sighting.longitude),
          parseFloat(location.latitude),
          parseFloat(location.longitude)
        );

        if (distance <= location.radius) {
          const notification = await Notification.create({
            userId: user.id,
            sightingId: sighting.id,
            title: `【${warningLabels[sighting.warningLevel]}】${location.name}周辺でヒグマ目撃`,
            message: `${location.name}から約${Math.round(distance)}m地点でヒグマが目撃されました。注意してください。`,
            type: 'sighting_alert',
            priority: sighting.warningLevel,
            latitude: sighting.latitude,
            longitude: sighting.longitude,
            distance: Math.round(distance)
          });

          // Send real-time notification via Socket.IO
          if (io) {
            io.to(`user-${user.id}`).emit('notification', notification);
          }
        }
      }
    }
  } catch (error) {
    console.error('Error sending notifications:', error);
  }
};

/**
 * Send system notification to user
 * @param {string} userId - User ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {Object} io - Socket.IO instance
 */
const sendSystemNotification = async (userId, title, message, io) => {
  try {
    if (isUsingDummyData()) {
      const notification = {
        id: generateId(),
        userId,
        sightingId: null,
        title,
        message,
        type: 'system_info',
        priority: 'low',
        isRead: false,
        latitude: null,
        longitude: null,
        distance: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      storage.notifications.unshift(notification);

      if (io) {
        io.to(`user-${userId}`).emit('notification', notification);
      }

      return notification;
    }

    const notification = await Notification.create({
      userId,
      title,
      message,
      type: 'system_info',
      priority: 'low'
    });

    if (io) {
      io.to(`user-${userId}`).emit('notification', notification);
    }

    return notification;
  } catch (error) {
    console.error('Error sending system notification:', error);
  }
};

/**
 * Send educational notification to user
 * @param {string} userId - User ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {Object} io - Socket.IO instance
 */
const sendEducationalNotification = async (userId, title, message, io) => {
  try {
    if (isUsingDummyData()) {
      const notification = {
        id: generateId(),
        userId,
        sightingId: null,
        title,
        message,
        type: 'educational',
        priority: 'low',
        isRead: false,
        latitude: null,
        longitude: null,
        distance: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      storage.notifications.unshift(notification);

      if (io) {
        io.to(`user-${userId}`).emit('notification', notification);
      }

      return notification;
    }

    const notification = await Notification.create({
      userId,
      title,
      message,
      type: 'educational',
      priority: 'low'
    });

    if (io) {
      io.to(`user-${userId}`).emit('notification', notification);
    }

    return notification;
  } catch (error) {
    console.error('Error sending educational notification:', error);
  }
};

module.exports = {
  calculateDistance,
  notifyNearbyUsers,
  sendSystemNotification,
  sendEducationalNotification
};
