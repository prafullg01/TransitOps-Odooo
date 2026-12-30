const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET all trips
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT t.*, 
             v.make as vehicle_make, v.model as vehicle_model, v.license_plate as vehicle_plate,
             d.name as driver_name
      FROM trips t
      LEFT JOIN vehicles v ON t.vehicle_id = v.id
      LEFT JOIN drivers d ON t.driver_id = d.id
      ORDER BY t.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching trips:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
