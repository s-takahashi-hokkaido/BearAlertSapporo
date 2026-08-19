const express = require('express');
const { body, validationResult } = require('express-validator');
const UserModel = require('../models/userModel');

const router = express.Router();

// Get user profile
router.get('/:id', async (req, res) => {
  try {
    const user = await UserModel.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add registered area
router.post(
  '/:id/areas',
  [
    body('name').trim().notEmpty(),
    body('latitude').isFloat({ min: -90, max: 90 }),
    body('longitude').isFloat({ min: -180, max: 180 }),
    body('radius').optional().isInt({ min: 100, max: 10000 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const area = await UserModel.addRegisteredArea(req.params.id, req.body);

      res.status(201).json({
        message: 'Area registered successfully',
        area,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Get user's registered areas
router.get('/:id/areas', async (req, res) => {
  try {
    const areas = await UserModel.getRegisteredAreas(req.params.id);
    res.json({ areas });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

