const { pgPool } = require('../config/database');
const bcrypt = require('bcrypt');

class UserModel {
  // Create new user
  static async create(userData) {
    const { username, email, password, phoneNumber } = userData;
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = `
      INSERT INTO users (username, email, password, phone_number, role)
      VALUES ($1, $2, $3, $4, 'citizen')
      RETURNING id, username, email, phone_number, role, created_at
    `;

    try {
      const result = await pgPool.query(query, [
        username,
        email,
        hashedPassword,
        phoneNumber || null,
      ]);
      return result.rows[0];
    } catch (error) {
      if (error.code === '23505') {
        throw new Error('Email or username already exists');
      }
      throw new Error(`Error creating user: ${error.message}`);
    }
  }

  // Find user by email
  static async findByEmail(email) {
    const query = 'SELECT * FROM users WHERE email = $1';

    try {
      const result = await pgPool.query(query, [email]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error finding user: ${error.message}`);
    }
  }

  // Find user by ID
  static async findById(userId) {
    const query = `
      SELECT id, username, email, phone_number, role, avatar_url, created_at
      FROM users
      WHERE id = $1
    `;

    try {
      const result = await pgPool.query(query, [userId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error finding user: ${error.message}`);
    }
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Update FCM token for push notifications
  static async updateFcmToken(userId, fcmToken) {
    const query = `
      UPDATE users
      SET fcm_token = $1, updated_at = NOW()
      WHERE id = $2
      RETURNING id
    `;

    try {
      const result = await pgPool.query(query, [fcmToken, userId]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error updating FCM token: ${error.message}`);
    }
  }

  // Add registered area for user
  static async addRegisteredArea(userId, areaData) {
    const { name, latitude, longitude, radius } = areaData;

    const query = `
      INSERT INTO registered_areas (user_id, name, latitude, longitude, radius)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    try {
      const result = await pgPool.query(query, [
        userId,
        name,
        latitude,
        longitude,
        radius || 1000,
      ]);
      return result.rows[0];
    } catch (error) {
      throw new Error(`Error adding registered area: ${error.message}`);
    }
  }

  // Get user's registered areas
  static async getRegisteredAreas(userId) {
    const query = `
      SELECT * FROM registered_areas
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;

    try {
      const result = await pgPool.query(query, [userId]);
      return result.rows;
    } catch (error) {
      throw new Error(`Error fetching registered areas: ${error.message}`);
    }
  }
}

module.exports = UserModel;

