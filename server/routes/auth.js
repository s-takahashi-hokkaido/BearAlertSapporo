const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const { body, validationResult } = require('express-validator');
const { User, isUsingDummyData } = require('../config/database');
const { auth } = require('../middleware/auth');
const { storage, generateId } = require('../config/dummyData');

const router = express.Router();

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET || 'your_jwt_secret',
    { expiresIn: '7d' }
  );
};

// Register new user
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').trim().notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, name, phone } = req.body;

    if (isUsingDummyData()) {
      // Dummy data mode
      const existingUser = storage.users.find(u => u.email === email);
      if (existingUser) {
        return res.status(400).json({ error: 'Email already registered' });
      }

      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        id: generateId(),
        email,
        password: hashedPassword,
        name,
        phone: phone || null,
        role: 'citizen',
        isVerified: false,
        notificationEnabled: true,
        notificationRadius: 2000,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      storage.users.push(newUser);
      const token = generateToken(newUser.id);

      const { password: _, ...userWithoutPassword } = newUser;
      return res.status(201).json({
        message: 'User registered successfully',
        token,
        user: userWithoutPassword
      });
    }

    // Database mode
    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const user = await User.create({
      email,
      password,
      name,
      phone
    });

    const token = generateToken(user.id);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: user.toPublicJSON()
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// Login
router.post('/login', [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;

    if (isUsingDummyData()) {
      // Dummy data mode
      const user = storage.users.find(u => u.email === email);
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid email or password' });
      }

      const token = generateToken(user.id);
      const { password: _, ...userWithoutPassword } = user;

      return res.json({
        message: 'Login successful',
        token,
        user: userWithoutPassword
      });
    }

    // Database mode
    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    const token = generateToken(user.id);

    res.json({
      message: 'Login successful',
      token,
      user: user.toPublicJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Failed to login' });
  }
});

// Get current user
router.get('/me', auth, async (req, res) => {
  try {
    if (isUsingDummyData()) {
      const user = storage.users.find(u => u.id === req.userId);
      if (!user) {
        return res.status(404).json({ error: 'User not found' });
      }
      const { password: _, ...userWithoutPassword } = user;
      return res.json({ user: userWithoutPassword });
    }

    res.json({ user: req.user.toPublicJSON() });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to get user data' });
  }
});

// Logout
router.post('/logout', auth, (req, res) => {
  res.json({ message: 'Logged out successfully' });
});

module.exports = router;
