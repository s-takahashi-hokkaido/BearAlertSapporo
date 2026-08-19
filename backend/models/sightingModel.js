const { pgPool } = require('../config/database');

class SightingModel {
  // Create a new bear sighting
  static async create(sightingData) {
    const {
      userId,
      latitude,
      longitude,
      description,
      photoUrl,
      sightingTime,
    } = sightingData;

    const query = `
      INSERT INTO sightings 
      (user_id, latitude, longitude, description, photo_url, sighting_time, status, trust_score)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending', 1)
      RETURNING *
    `;

    const values = [
      userId,
      latitude,
      longitude,
      description || null,
      photoUrl || null,
      sightingTime || new Date(),
    ];

    try {
      const result = await pgPool.query(query, values);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error creating sighting: ${error.message}`);
    }
  }

  // Get recent sightings within time range
  static async getRecent(hours = 24) {
    const query = `
      SELECT 
        s.*,
        u.username,
        u.avatar_url,
        COUNT(DISTINCT c.id) as confirmation_count
      FROM sightings s
      LEFT JOIN users u ON s.user_id = u.id
      LEFT JOIN confirmations c ON s.id = c.sighting_id
      WHERE s.sighting_time >= NOW() - INTERVAL '${hours} hours'
      AND s.status = 'verified'
      GROUP BY s.id, u.username, u.avatar_url
      ORDER BY s.sighting_time DESC
    `;

    try {
      const result = await pgPool.query(query);
      return result.rows;
    } catch (error) {
      throw new Error(`Error fetching recent sightings: ${error.message}`);
    }
  }

  // Get sightings within radius (in meters)
  static async getNearby(latitude, longitude, radiusMeters = 5000) {
    const query = `
      SELECT 
        s.*,
        u.username,
        (
          6371000 * acos(
            cos(radians($1)) * cos(radians(s.latitude)) *
            cos(radians(s.longitude) - radians($2)) +
            sin(radians($1)) * sin(radians(s.latitude))
          )
        ) AS distance
      FROM sightings s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.status = 'verified'
      HAVING distance <= $3
      ORDER BY distance
    `;

    try {
      const result = await pgPool.query(query, [latitude, longitude, radiusMeters]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error fetching nearby sightings: ${error.message}`);
    }
  }

  // Update sighting status
  static async updateStatus(sightingId, status) {
    const query = `
      UPDATE sightings
      SET status = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING *
    `;

    try {
      const result = await pgPool.query(query, [status, sightingId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating sighting status: ${error.message}`);
    }
  }

  // Update trust score based on confirmations
  static async updateTrustScore(sightingId) {
    const query = `
      UPDATE sightings s
      SET trust_score = LEAST(10, 1 + (
        SELECT COUNT(*) FROM confirmations WHERE sighting_id = s.id
      ))
      WHERE id = $1
      RETURNING *
    `;

    try {
      const result = await pgPool.query(query, [sightingId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating trust score: ${error.message}`);
    }
  }

  // Get sighting by ID
  static async getById(sightingId) {
    const query = `
      SELECT 
        s.*,
        u.username,
        u.avatar_url
      FROM sightings s
      LEFT JOIN users u ON s.user_id = u.id
      WHERE s.id = $1
    `;

    try {
      const result = await pgPool.query(query, [sightingId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error fetching sighting: ${error.message}`);
    }
  }
}

module.exports = SightingModel;

