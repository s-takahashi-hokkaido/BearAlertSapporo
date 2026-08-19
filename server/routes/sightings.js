const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { Sighting, User, Notification, isUsingDummyData } = require('../config/database');
const { auth, optionalAuth } = require('../middleware/auth');
const { storage, generateId } = require('../config/dummyData');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Configure multer for image upload
const multerStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = './uploads/sightings';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'sighting-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: multerStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

// Get all sightings with filters
router.get('/', optionalAuth, [
  query('hours').optional().isInt({ min: 1, max: 720 }),
  query('minLat').optional().isFloat(),
  query('maxLat').optional().isFloat(),
  query('minLng').optional().isFloat(),
  query('maxLng').optional().isFloat()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { hours = 24, minLat, maxLat, minLng, maxLng } = req.query;
    const timeLimit = new Date(Date.now() - hours * 60 * 60 * 1000);

    if (isUsingDummyData()) {
      // Dummy data mode
      let filteredSightings = storage.sightings.filter(s => new Date(s.createdAt) >= timeLimit);

      // Apply bounding box filter if provided
      if (minLat && maxLat && minLng && maxLng) {
        filteredSightings = filteredSightings.filter(s => 
          s.latitude >= parseFloat(minLat) &&
          s.latitude <= parseFloat(maxLat) &&
          s.longitude >= parseFloat(minLng) &&
          s.longitude <= parseFloat(maxLng)
        );
      }

      // Sort by date descending
      filteredSightings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

      return res.json({ sightings: filteredSightings, count: filteredSightings.length });
    }

    // Database mode
    const { Op } = require('sequelize');
    const where = {
      createdAt: {
        [Op.gte]: timeLimit
      }
    };

    if (minLat && maxLat && minLng && maxLng) {
      where.latitude = { [Op.between]: [parseFloat(minLat), parseFloat(maxLat)] };
      where.longitude = { [Op.between]: [parseFloat(minLng), parseFloat(maxLng)] };
    }

    const sightings = await Sighting.findAll({
      where,
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'role']
      }],
      order: [['createdAt', 'DESC']]
    });

    res.json({ sightings, count: sightings.length });
  } catch (error) {
    console.error('Get sightings error:', error);
    res.status(500).json({ error: 'Failed to fetch sightings' });
  }
});

// Get single sighting by ID
router.get('/:id', async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const sighting = storage.sightings.find(s => s.id === req.params.id);
      if (!sighting) {
        return res.status(404).json({ error: 'Sighting not found' });
      }
      return res.json({ sighting });
    }

    const sighting = await Sighting.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'role']
      }]
    });

    if (!sighting) {
      return res.status(404).json({ error: 'Sighting not found' });
    }

    res.json({ sighting });
  } catch (error) {
    console.error('Get sighting error:', error);
    res.status(500).json({ error: 'Failed to fetch sighting' });
  }
});

// Create new sighting
router.post('/', auth, upload.single('image'), [
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('description').optional().trim(),
  body('bearCount').optional().isInt({ min: 1 }),
  body('hasCubs').optional().isBoolean(),
  body('behavior').optional().isIn(['calm', 'feeding', 'aggressive', 'fleeing', 'unknown']),
  body('location').optional().trim(),
  body('warningLevel').optional().isIn(['low', 'medium', 'high'])
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      latitude,
      longitude,
      description,
      bearCount = 1,
      hasCubs = false,
      behavior = 'unknown',
      location,
      warningLevel = 'medium'
    } = req.body;

    const sightingData = {
      userId: req.userId,
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      description,
      bearCount: parseInt(bearCount),
      hasCubs: hasCubs === 'true' || hasCubs === true,
      behavior,
      imageUrl: req.file ? `/uploads/sightings/${req.file.filename}` : null,
      location,
      warningLevel,
      trustScore: req.user.role === 'admin' ? 90 : 50,
      verificationStatus: 'pending',
      confirmedBy: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isUsingDummyData()) {
      // Dummy data mode
      const newSighting = {
        id: generateId(),
        ...sightingData,
        user: {
          id: req.user.id,
          name: req.user.name,
          role: req.user.role,
        }
      };

      storage.sightings.unshift(newSighting);

      // Broadcast via Socket.IO
      const io = req.app.get('io');
      if (io) {
        io.emit('new-sighting', newSighting);
      }

      return res.status(201).json({
        message: 'Sighting reported successfully',
        sighting: newSighting
      });
    }

    // Database mode
    const sighting = await Sighting.create(sightingData);

    await sighting.reload({
      include: [{
        model: User,
        as: 'user',
        attributes: ['id', 'name', 'role']
      }]
    });

    // Broadcast via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.emit('new-sighting', sighting);
    }

    res.status(201).json({
      message: 'Sighting reported successfully',
      sighting
    });
  } catch (error) {
    console.error('Create sighting error:', error);
    res.status(500).json({ error: 'Failed to create sighting' });
  }
});

// Confirm sighting
router.post('/:id/confirm', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const sighting = storage.sightings.find(s => s.id === req.params.id);
      if (!sighting) {
        return res.status(404).json({ error: 'Sighting not found' });
      }

      sighting.confirmedBy += 1;
      sighting.trustScore = Math.min(100, sighting.trustScore + 10);
      sighting.updatedAt = new Date();

      return res.json({
        message: 'Sighting confirmed',
        sighting
      });
    }

    const sighting = await Sighting.findByPk(req.params.id);
    if (!sighting) {
      return res.status(404).json({ error: 'Sighting not found' });
    }

    sighting.confirmedBy += 1;
    sighting.trustScore = Math.min(100, sighting.trustScore + 10);
    await sighting.save();

    res.json({
      message: 'Sighting confirmed',
      sighting
    });
  } catch (error) {
    console.error('Confirm sighting error:', error);
    res.status(500).json({ error: 'Failed to confirm sighting' });
  }
});

// Update sighting verification status (admin only)
router.put('/:id/verify', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Admin access required' });
    }

    const { verificationStatus } = req.body;

    if (isUsingDummyData()) {
      const sighting = storage.sightings.find(s => s.id === req.params.id);
      if (!sighting) {
        return res.status(404).json({ error: 'Sighting not found' });
      }

      sighting.verificationStatus = verificationStatus;
      if (verificationStatus === 'verified') {
        sighting.trustScore = 100;
      } else if (verificationStatus === 'false_report') {
        sighting.trustScore = 0;
      }
      sighting.updatedAt = new Date();

      return res.json({
        message: 'Sighting verification updated',
        sighting
      });
    }

    const sighting = await Sighting.findByPk(req.params.id);
    if (!sighting) {
      return res.status(404).json({ error: 'Sighting not found' });
    }

    sighting.verificationStatus = verificationStatus;
    if (verificationStatus === 'verified') {
      sighting.trustScore = 100;
    } else if (verificationStatus === 'false_report') {
      sighting.trustScore = 0;
    }
    await sighting.save();

    res.json({
      message: 'Sighting verification updated',
      sighting
    });
  } catch (error) {
    console.error('Verify sighting error:', error);
    res.status(500).json({ error: 'Failed to verify sighting' });
  }
});

module.exports = router;
