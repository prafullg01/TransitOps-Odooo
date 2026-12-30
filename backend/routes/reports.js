const express = require('express');
const router = express.Router();
const db = require('../db');
const { authenticateToken } = require('../middleware/auth');

// GET reports metrics aggregated per vehicle
router.get('/', authenticateToken, async (req, res) => {
  try {
    // Gather all necessary raw tables to run calculations in memory
    const vehiclesRes = await db.query('SELECT * FROM vehicles');
    const vehicles = vehiclesRes.rows;

    const fuelLogsRes = await db.query('SELECT * FROM fuel_logs');
    const fuelLogs = fuelLogsRes.rows;

    const maintenanceLogsRes = await db.query('SELECT * FROM maintenance_logs');
    const maintenanceLogs = maintenanceLogsRes.rows;

    const tripsRes = await db.query('SELECT * FROM trips');
    const trips = tripsRes.rows;

    const reports = vehicles.map(vehicle => {
      // 1. Fuel efficiency calculations
      const vFuelLogs = fuelLogs.filter(f => f.vehicle_id === vehicle.id);
      const totalFuel = vFuelLogs.reduce((sum, f) => sum + parseFloat(f.fuel_amount), 0);
      const totalDistance = vFuelLogs.reduce((sum, f) => sum + parseFloat(f.distance_traveled), 0);
      const fuelCost = vFuelLogs.reduce((sum, f) => sum + parseFloat(f.cost), 0);
      const fuelEfficiency = totalFuel > 0 ? totalDistance / totalFuel : 0.0;

      // 2. Maintenance costs calculations
      const vMaintLogs = maintenanceLogs.filter(m => m.vehicle_id === vehicle.id);
      const maintenanceCost = vMaintLogs.reduce((sum, m) => sum + parseFloat(m.cost), 0);

      // Operational Cost = Fuel Cost + Maintenance Cost
      const operationalCost = fuelCost + maintenanceCost;


      return {
        vehicle_id: vehicle.id,
        make: vehicle.make,
        model: vehicle.model,
        license_plate: vehicle.license_plate,
        fuel: {
          total_distance: totalDistance,
          total_fuel: totalFuel,
          efficiency: Math.round(fuelEfficiency * 100) / 100
        },
        costs: {
          fuel_cost: fuelCost,
          maintenance_cost: maintenanceCost,
          operational_cost: operationalCost
        }
      };
    });

    res.json(reports);
  } catch (err) {
    console.error('Error compiling reports:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
