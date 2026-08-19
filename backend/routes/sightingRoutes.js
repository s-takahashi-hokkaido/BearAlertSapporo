const express = require('express');
const { body, validationResult } = require('express-validator');
const SightingModel = require('../models/sightingModel');
const ActivityLog = require('../models/activityLogModel');
const { sendPushNotification } = require('../config/firebase');
const { pgPool } = require('../config/database');

const router = express.Router();

// Post new sighting
router.post(
  '/',
  [
    body('userId').isUUID(),
    body('latitude').isFloat({ min: -90, max: 90 }),
    body('longitude').isFloat({ min: -180, max: 180 }),
    body('description').optional().trim(),
    body('photoUrl').optional().isURL(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    try {
      const sighting = await SightingModel.create(req.body);

      // Log activity
      await ActivityLog.create({
        userId: req.body.userId,
        action: 'sighting_posted',
        details: {
          sightingId: sighting.id,
          location: { lat: sighting.latitude, lng: sighting.longitude },
        },
        ipAddress: req.ip,
        userAgent: req.get('user-agent'),
      });

      // Send notifications to nearby users
      await notifyNearbyUsers(sighting);

      res.status(201).json({
        message: 'Sighting reported successfully',
        sighting,
      });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
);

// Get recent sightings
router.get('/recent', async (req, res) => {
  try {
    const hours = parseInt(req.query.hours) || 24;
    const sightings = await SightingModel.getRecent(hours);

    res.json({ sightings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get nearby sightings
router.get('/nearby', async (req, res) => {
  try {
    const { latitude, longitude, radius } = req.query;

    if (!latitude || !longitude) {
      return res.status(400).json({ error: 'Latitude and longitude are required' });
    }

    const radiusMeters = parseInt(radius) || 5000;
    const sightings = await SightingModel.getNearby(
      parseFloat(latitude),
      parseFloat(longitude),
      radiusMeters
    );

    res.json({ sightings });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Confirm a sighting
router.post('/:id/confirm', async (req, res) => {
  try {
    const { id } = req.params;
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ error: 'User ID is required' });
    }

    // Add confirmation
    const query = `
      INSERT INTO confirmations (sighting_id, user_id)
      VALUES ($1, $2)
      ON CONFLICT (sighting_id, user_id) DO NOTHING
      RETURNING *
    `;

    await pgPool.query(query, [id, userId]);

    // Update trust score
    const updatedSighting = await SightingModel.updateTrustScore(id);

    // Log activity
    await ActivityLog.create({
      userId: userId,
      action: 'sighting_confirmed',
      details: { sightingId: id },
      ipAddress: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      message: 'Sighting confirmed',
      sighting: updatedSighting,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update sighting status (admin only)
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['pending', 'verified', 'rejected', 'resolved'].includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const sighting = await SightingModel.updateStatus(id, status);

    res.json({
      message: 'Sighting status updated',
      sighting,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get sighting by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const sighting = await SightingModel.getById(id);

    if (!sighting) {
      return res.status(404).json({ error: 'Sighting not found' });
    }

    res.json({ sighting });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Helper function to notify nearby users
async function notifyNearbyUsers(sighting) {
  try {
    // Find users with registered areas near the sighting
    const query = `
      SELECT DISTINCT u.fcm_token, ra.name, ra.radius,
      (
        6371000 * acos(
          cos(radians($1)) * cos(radians(ra.latitude)) *
          cos(radians(ra.longitude) - radians($2)) +
          sin(radians($1)) * sin(radians(ra.latitude))
        )
      ) AS distance
      FROM users u
      JOIN registered_areas ra ON u.id = ra.user_id
      WHERE u.fcm_token IS NOT NULL
      HAVING distance <= ra.radius
    `;

    const result = await pgPool.query(query, [sighting.latitude, sighting.longitude]);

    if (result.rows.length > 0) {
      const tokens = result.rows
        .map(row => row.fcm_token)
        .filter(token => token);

      if (tokens.length > 0) {
        const alertLevel = getAlertLevel(result.rows[0].distance);
        
        await sendPushNotification(
          tokens,
          {
            title: `🐻 クマ出没警報 (${alertLevel})`,
            body: `登録エリアの近くでクマが目撃されました。注意してください。`,
          },
          {
            sightingId: sighting.id,
            latitude: String(sighting.latitude),
            longitude: String(sighting.longitude),
            alertLevel,
          }
        );

        // Save notifications to database
        for (const row of result.rows) {
          await pgPool.query(
            `INSERT INTO notifications (user_id, sighting_id, title, body, alert_level)
             SELECT u.id, $1, $2, $3, $4
             FROM users u
             JOIN registered_areas ra ON u.id = ra.user_id
             WHERE u.fcm_token = $5`,
            [
              sighting.id,
              `クマ出没警報 (${alertLevel})`,
              `登録エリアの近くでクマが目撃されました。注意してください。`,
              alertLevel,
              row.fcm_token,
            ]
          );
        }
      }
    }
  } catch (error) {
    console.error('Error notifying nearby users:', error);
  }
}

// Determine alert level based on distance
function getAlertLevel(distanceMeters) {
  if (distanceMeters <= 500) return 'danger';
  if (distanceMeters <= 1000) return 'warning';
  return 'caution';
}

module.exports = router;

