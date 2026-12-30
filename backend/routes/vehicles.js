const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET all vehicles
router.get('/', authenticateToken, async (req, res) => {
  try {
    const { status, home_depot } = req.query;
    let queryText = 'SELECT * FROM vehicles WHERE 1=1';
    const params = [];

    if (status) {
      params.push(status);
      queryText += ` AND status = $${params.length}`;
    }

    if (home_depot) {
      params.push(home_depot);
      queryText += ` AND home_depot = $${params.length}`;
    }

    queryText += ' ORDER BY id DESC';

    const result = await db.query(queryText, params);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching vehicles:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
