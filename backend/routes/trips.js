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

// POST new trip
router.post('/', authenticateToken, requireRole(['Fleet Manager', 'Driver']), async (req, res) => {
  const { source, destination, cargo_weight, revenue, vehicle_id, driver_id, status } = req.body;

  if (!source || !destination || !cargo_weight) {
    return res.status(400).json({ error: 'Missing source, destination or cargo weight' });
  }

  try {
    // If dispatch is requested immediately
    if (status === 'Dispatched') {
      if (!vehicle_id || !driver_id) {
        return res.status(400).json({ error: 'Vehicle and Driver are required to dispatch a trip' });
      }

      // Check vehicle availability
      const vehRes = await db.query('SELECT status FROM vehicles WHERE id = $1', [vehicle_id]);
      if (vehRes.rows.length === 0 || vehRes.rows[0].status !== 'Available') {
        return res.status(400).json({ error: 'Vehicle is not available' });
      }

      // Check driver availability
      const drvRes = await db.query('SELECT status FROM drivers WHERE id = $1', [driver_id]);
      if (drvRes.rows.length === 0 || drvRes.rows[0].status !== 'Available') {
        return res.status(400).json({ error: 'Driver is not available' });
      }
    }

    const initialStatus = status || 'Draft';

    const result = await db.query(
      `INSERT INTO trips (source, destination, cargo_weight, status, vehicle_id, driver_id, revenue)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [source, destination, cargo_weight, initialStatus, vehicle_id || null, driver_id || null, revenue || 0.00]
    );

    const trip = result.rows[0];

    // If dispatched, update vehicle and driver status
    if (initialStatus === 'Dispatched') {
      await db.query("UPDATE vehicles SET status = 'On Trip' WHERE id = $1", [vehicle_id]);
      await db.query("UPDATE drivers SET status = 'On Trip' WHERE id = $1", [driver_id]);
    }

    res.status(201).json(trip);
  } catch (err) {
    console.error('Error creating trip:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});


module.exports = router;
