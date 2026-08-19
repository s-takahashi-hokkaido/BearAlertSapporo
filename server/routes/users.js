const express = require('express');
const { body, validationResult } = require('express-validator');
const { User, WatchLocation, isUsingDummyData } = require('../config/database');
const { auth } = require('../middleware/auth');
const { storage, generateId } = require('../config/dummyData');

const router = express.Router();

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const user = storage.users.find(u => u.id === req.userId);
      const watchLocations = storage.watchLocations.filter(w => w.userId === req.userId);
      
      const { password, ...userWithoutPassword } = user;
      return res.json({ user: userWithoutPassword, watchLocations });
    }

    const user = await User.findByPk(req.userId, {
      include: [{
        model: WatchLocation,
        as: 'watchLocations'
      }]
    });

    res.json({ user: user.toPublicJSON(), watchLocations: user.watchLocations });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update user profile
router.put('/profile', auth, [
  body('name').optional().trim().notEmpty(),
  body('phone').optional().trim(),
  body('notificationEnabled').optional().isBoolean(),
  body('notificationRadius').optional().isInt({ min: 500, max: 5000 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, phone, notificationEnabled, notificationRadius } = req.body;

    if (isUsingDummyData()) {
      const user = storage.users.find(u => u.id === req.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }

      if (name !== undefined) user.name = name;
      if (phone !== undefined) user.phone = phone;
      if (notificationEnabled !== undefined) user.notificationEnabled = notificationEnabled;
      if (notificationRadius !== undefined) user.notificationRadius = notificationRadius;
      user.updatedAt = new Date();

      const { password, ...userWithoutPassword } = user;
      return res.json({
        message: 'Profile updated successfully',
        user: userWithoutPassword
      });
    }

    const user = await User.findByPk(req.userId);
    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (notificationEnabled !== undefined) user.notificationEnabled = notificationEnabled;
    if (notificationRadius !== undefined) user.notificationRadius = notificationRadius;

    await user.save();

    res.json({
      message: 'Profile updated successfully',
      user: user.toPublicJSON()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// Get watch locations
router.get('/locations', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const locations = storage.watchLocations
        .filter(w => w.userId === req.userId)
        .sort((a, b) => {
          if (a.isPrimary !== b.isPrimary) return b.isPrimary ? 1 : -1;
          return new Date(a.createdAt) - new Date(b.createdAt);
        });

      return res.json({ locations });
    }

    const locations = await WatchLocation.findAll({
      where: { userId: req.userId },
      order: [['isPrimary', 'DESC'], ['createdAt', 'ASC']]
    });

    res.json({ locations });
  } catch (error) {
    console.error('Get locations error:', error);
    res.status(500).json({ error: 'Failed to get watch locations' });
  }
});

// Add watch location
router.post('/locations', auth, [
  body('name').trim().notEmpty(),
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('address').optional().trim(),
  body('radius').optional().isInt({ min: 100, max: 5000 }),
  body('isPrimary').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, latitude, longitude, address, radius = 1000, isPrimary = false } = req.body;

    if (isUsingDummyData()) {
      // If setting as primary, unset other primary locations
      if (isPrimary) {
        storage.watchLocations
          .filter(w => w.userId === req.userId)
          .forEach(w => w.isPrimary = false);
      }

      const newLocation = {
        id: generateId(),
        userId: req.userId,
        name,
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address: address || null,
        radius: parseInt(radius),
        isPrimary,
        alertEnabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      storage.watchLocations.push(newLocation);

      return res.status(201).json({
        message: 'Watch location added successfully',
        location: newLocation
      });
    }

    // If setting as primary, unset other primary locations
    if (isPrimary) {
      await WatchLocation.update(
        { isPrimary: false },
        { where: { userId: req.userId } }
      );
    }

    const location = await WatchLocation.create({
      userId: req.userId,
      name,
      latitude,
      longitude,
      address,
      radius,
      isPrimary
    });

    res.status(201).json({
      message: 'Watch location added successfully',
      location
    });
  } catch (error) {
    console.error('Add location error:', error);
    res.status(500).json({ error: 'Failed to add watch location' });
  }
});

// Update watch location
router.put('/locations/:id', auth, [
  body('name').optional().trim().notEmpty(),
  body('radius').optional().isInt({ min: 100, max: 5000 }),
  body('isPrimary').optional().isBoolean(),
  body('alertEnabled').optional().isBoolean()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, radius, isPrimary, alertEnabled } = req.body;

    if (isUsingDummyData()) {
      const location = storage.watchLocations.find(
        w => w.id === req.params.id && w.userId === req.userId
      );

      if (!location) {
        return res.status(404).json({ error: 'Watch location not found' });
      }

      if (isPrimary && !location.isPrimary) {
        storage.watchLocations
          .filter(w => w.userId === req.userId)
          .forEach(w => w.isPrimary = false);
      }

      if (name !== undefined) location.name = name;
      if (radius !== undefined) location.radius = parseInt(radius);
      if (isPrimary !== undefined) location.isPrimary = isPrimary;
      if (alertEnabled !== undefined) location.alertEnabled = alertEnabled;
      location.updatedAt = new Date();

      return res.json({
        message: 'Watch location updated successfully',
        location
      });
    }

    const location = await WatchLocation.findOne({
      where: {
        id: req.params.id,
        userId: req.userId
      }
    });

    if (!location) {
      return res.status(404).json({ error: 'Watch location not found' });
    }

    if (isPrimary && !location.isPrimary) {
      await WatchLocation.update(
        { isPrimary: false },
        { where: { userId: req.userId } }
      );
    }

    if (name !== undefined) location.name = name;
    if (radius !== undefined) location.radius = radius;
    if (isPrimary !== undefined) location.isPrimary = isPrimary;
    if (alertEnabled !== undefined) location.alertEnabled = alertEnabled;

    await location.save();

    res.json({
      message: 'Watch location updated successfully',
      location
    });
  } catch (error) {
    console.error('Update location error:', error);
    res.status(500).json({ error: 'Failed to update watch location' });
  }
});

// Delete watch location
router.delete('/locations/:id', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const index = storage.watchLocations.findIndex(
        w => w.id === req.params.id && w.userId === req.userId
      );

      if (index === -1) {
        return res.status(404).json({ error: 'Watch location not found' });
      }

      storage.watchLocations.splice(index, 1);

      return res.json({ message: 'Watch location deleted successfully' });
    }

    const location = await WatchLocation.findOne({
      where: {
        id: req.params.id,
        userId: req.userId
      }
    });

    if (!location) {
      return res.status(404).json({ error: 'Watch location not found' });
    }

    await location.destroy();

    res.json({ message: 'Watch location deleted successfully' });
  } catch (error) {
    console.error('Delete location error:', error);
    res.status(500).json({ error: 'Failed to delete watch location' });
  }
});

module.exports = router;
