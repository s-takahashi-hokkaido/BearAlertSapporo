const express = require('express');
const { pgPool } = require('../config/database');

const router = express.Router();

// Get all educational content
router.get('/', async (req, res) => {
  try {
    const { category, contentType } = req.query;
    
    let query = 'SELECT * FROM educational_content WHERE 1=1';
    const params = [];
    
    if (category) {
      params.push(category);
      query += ` AND category = $${params.length}`;
    }
    
    if (contentType) {
      params.push(contentType);
      query += ` AND content_type = $${params.length}`;
    }
    
    query += ' ORDER BY created_at DESC';

    const result = await pgPool.query(query, params);
    
    res.json({ content: result.rows });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get educational content by ID
router.get('/:id', async (req, res) => {
  try {
    const query = 'SELECT * FROM educational_content WHERE id = $1';
    const result = await pgPool.query(query, [req.params.id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Content not found' });
    }

    // Increment view count
    await pgPool.query(
      'UPDATE educational_content SET view_count = view_count + 1 WHERE id = $1',
      [req.params.id]
    );

    res.json({ content: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create educational content (admin only)
router.post('/', async (req, res) => {
  try {
    const { title, contentType, contentUrl, description, category } = req.body;

    const query = `
      INSERT INTO educational_content 
      (title, content_type, content_url, description, category)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;

    const result = await pgPool.query(query, [
      title,
      contentType,
      contentUrl,
      description,
      category,
    ]);

    res.status(201).json({
      message: 'Content created successfully',
      content: result.rows[0],
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

