import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Check, Fuel, Settings, DollarSign } from 'lucide-react';

const MaintenanceFuel = () => {
  const { token, user } = useAuth();
  const [activeTab, setActiveTab] = useState('maintenance');

  // Logs data
  const [maintenance, setMaintenance] = useState([]);
  const [fuelLogs, setFuelLogs] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form visibility
  const [showMaintForm, setShowMaintForm] = useState(false);
  const [showFuelForm, setShowFuelForm] = useState(false);
  const [closeMaintId, setCloseMaintId] = useState(null);

  // Maint Form states
  const [maintVehId, setMaintVehId] = useState('');
  const [maintDesc, setMaintDesc] = useState('');
  const [maintOdo, setMaintOdo] = useState('');
  const [maintCost, setMaintCost] = useState('');
  
  // Maint Close Form states
  const [closeCost, setCloseCost] = useState('');
  const [closeEndDate, setCloseEndDate] = useState('');

  // Fuel Form states
  const [fuelVehId, setFuelVehId] = useState('');
  const [fuelDriverId, setFuelDriverId] = useState('');
  const [fuelAmt, setFuelAmt] = useState('');
  const [fuelDist, setFuelDist] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [fuelDate, setFuelDate] = useState('');

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const [maintRes, fuelRes, expRes, vehRes, drvRes] = await Promise.all([
        fetch('/api/maintenance', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/expenses/fuel', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/expenses/other', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/vehicles', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/drivers', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);

      const maintData = await maintRes.json();
      const fuelData = await fuelRes.json();
      const expData = await expRes.json();
      const vehData = await vehRes.json();
      const drvData = await drvRes.json();

      setMaintenance(maintData);
      setFuelLogs(fuelData);
      setExpenses(expData);
      setVehicles(vehData);
      setDrivers(drvData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchAllData();
    }
  }, [token]);

  const handleMaintSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/maintenance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          vehicle_id: parseInt(maintVehId),
          description: maintDesc,
          odometer_at_service: parseInt(maintOdo),
          cost: parseFloat(maintCost) || 0.0,
          start_date: new Date().toISOString().split('T')[0]
        })
      });

      if (res.ok) {
        setShowMaintForm(false);
        setMaintVehId('');
        setMaintDesc('');
        setMaintOdo('');
        setMaintCost('');
        fetchAllData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create maintenance');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCloseMaintSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/maintenance/${closeMaintId}/close`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          cost: parseFloat(closeCost) || 0.0,
          end_date: closeEndDate || new Date().toISOString().split('T')[0]
        })
      });

      if (res.ok) {
        setCloseMaintId(null);
        setCloseCost('');
        setCloseEndDate('');
        fetchAllData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to close maintenance');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleFuelSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/expenses/fuel', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          vehicle_id: parseInt(fuelVehId),
          driver_id: parseInt(fuelDriverId),
          fuel_amount: parseFloat(fuelAmt),
          distance_traveled: parseFloat(fuelDist),
          cost: parseFloat(fuelCost),
          date: fuelDate || new Date().toISOString().split('T')[0]
        })
      });

      if (res.ok) {
        setShowFuelForm(false);
        setFuelVehId('');
        setFuelDriverId('');
        setFuelAmt('');
        setFuelDist('');
        setFuelCost('');
        setFuelDate('');
        fetchAllData();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to add fuel entry');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isManager = user?.role === 'Fleet Manager';
  const isDriverOrManager = user?.role === 'Fleet Manager' || user?.role === 'Driver';


  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white tracking-tight">Maintenance & Fuel logs</h2>
    </div>
  );
};

export default MaintenanceFuel;
