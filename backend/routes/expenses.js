const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET all fuel logs
router.get('/fuel', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT f.*, 
             v.make as vehicle_make, v.model as vehicle_model, v.license_plate as vehicle_plate,
             d.name as driver_name
      FROM fuel_logs f
      JOIN vehicles v ON f.vehicle_id = v.id
      JOIN drivers d ON f.driver_id = d.id
      ORDER BY f.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching fuel logs:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
