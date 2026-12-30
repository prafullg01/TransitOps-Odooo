const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken, requireRole } = require('../middleware/auth');

// GET all maintenance logs
router.get('/', authenticateToken, async (req, res) => {
  try {
    const result = await db.query(`
      SELECT m.*, v.make as vehicle_make, v.model as vehicle_model, v.license_plate as vehicle_plate
      FROM maintenance_logs m
      JOIN vehicles v ON m.vehicle_id = v.id
      ORDER BY m.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching maintenance logs:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST create maintenance log
router.post('/', authenticateToken, requireRole(['Fleet Manager']), async (req, res) => {
  const { vehicle_id, description, odometer_at_service, cost, start_date } = req.body;

  if (!vehicle_id || !description || !odometer_at_service) {
    return res.status(400).json({ error: 'Missing required fields: vehicle_id, description, odometer_at_service' });
  }

  try {
    const checkVehicle = await db.query('SELECT status FROM vehicles WHERE id = $1', [vehicle_id]);
    if (checkVehicle.rows.length === 0) {
      return res.status(404).json({ error: 'Vehicle not found' });
    }

    const result = await db.query(
      `INSERT INTO maintenance_logs (vehicle_id, description, status, odometer_at_service, cost, start_date)
       VALUES ($1, $2, 'Open', $3, $4, $5) RETURNING *`,
      [vehicle_id, description, odometer_at_service, cost || 0.00, start_date || new Date()]
    );

    // Set vehicle status to 'In Shop'
    await db.query("UPDATE vehicles SET status = 'In Shop' WHERE id = $1", [vehicle_id]);

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating maintenance log:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
