const express = require('express');
const { Notification, Sighting, isUsingDummyData } = require('../config/database');
const { auth } = require('../middleware/auth');
const { storage } = require('../config/dummyData');

const router = express.Router();

// Get user notifications
router.get('/', auth, async (req, res) => {
  try {
    const { unreadOnly = false, limit = 50 } = req.query;

    if (isUsingDummyData()) {
      let notifications = storage.notifications.filter(n => n.userId === req.userId);
      
      if (unreadOnly === 'true') {
        notifications = notifications.filter(n => !n.isRead);
      }

      // Sort by date descending
      notifications.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      // Apply limit
      notifications = notifications.slice(0, parseInt(limit));

      // Add sighting data if exists
      notifications = notifications.map(n => {
        if (n.sightingId) {
          const sighting = storage.sightings.find(s => s.id === n.sightingId);
          return { ...n, sighting };
        }
        return n;
      });

      const unreadCount = storage.notifications.filter(
        n => n.userId === req.userId && !n.isRead
      ).length;

      return res.json({ notifications, unreadCount });
    }

    const { Op } = require('sequelize');
    const where = { userId: req.userId };
    
    if (unreadOnly === 'true') {
      where.isRead = false;
    }

    const notifications = await Notification.findAll({
      where,
      include: [{
        model: Sighting,
        as: 'sighting',
        required: false
      }],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit)
    });

    const unreadCount = await Notification.count({
      where: {
        userId: req.userId,
        isRead: false
      }
    });

    res.json({ notifications, unreadCount });
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
});

// Mark notification as read
router.put('/:id/read', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const notification = storage.notifications.find(
        n => n.id === req.params.id && n.userId === req.userId
      );

      if (!notification) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      notification.isRead = true;
      notification.updatedAt = new Date();

      return res.json({
        message: 'Notification marked as read',
        notification
      });
    }

    const notification = await Notification.findOne({
      where: {
        id: req.params.id,
        userId: req.userId
      }
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    notification.isRead = true;
    await notification.save();

    res.json({
      message: 'Notification marked as read',
      notification
    });
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ error: 'Failed to update notification' });
  }
});

// Mark all notifications as read
router.put('/read-all', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      storage.notifications
        .filter(n => n.userId === req.userId && !n.isRead)
        .forEach(n => {
          n.isRead = true;
          n.updatedAt = new Date();
        });

      return res.json({ message: 'All notifications marked as read' });
    }

    await Notification.update(
      { isRead: true },
      {
        where: {
          userId: req.userId,
          isRead: false
        }
      }
    );

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    res.status(500).json({ error: 'Failed to update notifications' });
  }
});

// Delete notification
router.delete('/:id', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const index = storage.notifications.findIndex(
        n => n.id === req.params.id && n.userId === req.userId
      );

      if (index === -1) {
        return res.status(404).json({ error: 'Notification not found' });
      }

      storage.notifications.splice(index, 1);

      return res.json({ message: 'Notification deleted successfully' });
    }

    const notification = await Notification.findOne({
      where: {
        id: req.params.id,
        userId: req.userId
      }
    });

    if (!notification) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    await notification.destroy();

    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    console.error('Delete notification error:', error);
    res.status(500).json({ error: 'Failed to delete notification' });
  }
});

module.exports = router;
