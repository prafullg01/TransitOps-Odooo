import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Plus, Check, Play, X, Star } from 'lucide-react';

const Trips = () => {
  const { token, user } = useAuth();
  const [trips, setTrips] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  // Recommendations state
  const [recommendations, setRecommendations] = useState([]);
  const [fetchingRecs, setFetchingRecs] = useState(false);

  // Completion modal state
  const [completeTripId, setCompleteTripId] = useState(null);
  const [odoReading, setOdoReading] = useState('');
  const [fuelAmt, setFuelAmt] = useState('');
  const [fuelCost, setFuelCost] = useState('');

  // Form states
  const [source, setSource] = useState('New York');
  const [destination, setDestination] = useState('Chicago');
  const [cargoWeight, setCargoWeight] = useState('');
  const [revenue, setRevenue] = useState('');
  const [vehicleId, setVehicleId] = useState('');
  const [driverId, setDriverId] = useState('');

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/trips', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setTrips(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchAssets = async () => {
    try {
      const [vRes, dRes] = await Promise.all([
        fetch('/api/vehicles', { headers: { 'Authorization': `Bearer ${token}` } }),
        fetch('/api/drivers', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const vData = await vRes.json();
      const dData = await dRes.json();
      setVehicles(vData);
      setDrivers(dData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (token) {
      fetchTrips();
      fetchAssets();
    }
  }, [token]);

  const handleFetchRecommendations = async () => {
    const w = parseFloat(cargoWeight);
    if (isNaN(w) || w <= 0) {
      alert('Please enter a valid cargo weight to generate recommendations.');
      return;
    }

    setFetchingRecs(true);
    try {
      const res = await fetch(`/api/trips/recommendations?cargo_weight=${w}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setRecommendations(data);
    } catch (err) {
      console.error(err);
    } finally {
      setFetchingRecs(false);
    }
  };

  const selectRecommendation = (rec) => {
    setVehicleId(rec.vehicle_id);
    setDriverId(rec.driver_id);
  };

  const resetForm = () => {
    setSource('New York');
    setDestination('Chicago');
    setCargoWeight('');
    setRevenue('');
    setVehicleId('');
    setDriverId('');
    setRecommendations([]);
    setShowAddForm(false);
  };

  const handleCreateTrip = async (e, shouldDispatch = false) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          source,
          destination,
          cargo_weight: parseFloat(cargoWeight),
          revenue: parseFloat(revenue) || 0.0,
          vehicle_id: vehicleId ? parseInt(vehicleId) : null,
          driver_id: driverId ? parseInt(driverId) : null,
          status: shouldDispatch ? 'Dispatched' : 'Draft'
        })
      });

      if (res.ok) {
        resetForm();
        fetchTrips();
        fetchAssets(); // Refresh vehicle/driver lists
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to create trip');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDispatch = async (tripId) => {
    try {
      const res = await fetch(`/api/trips/${tripId}/dispatch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        fetchTrips();
        fetchAssets();
      } else {
        const err = await res.json();
        alert(err.error || 'Dispatch failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancel = async (tripId) => {
    if (!window.confirm('Are you sure you want to cancel this trip?')) return;
    try {
      const res = await fetch(`/api/trips/${tripId}/cancel`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchTrips();
        fetchAssets();
      } else {
        const err = await res.json();
        alert(err.error || 'Cancellation failed');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/trips/${completeTripId}/complete`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          odometer_reading: parseInt(odoReading),
          fuel_amount: parseFloat(fuelAmt) || null,
          fuel_cost: parseFloat(fuelCost) || null
        })
      });

      if (res.ok) {
        setCompleteTripId(null);
        setOdoReading('');
        setFuelAmt('');
        setFuelCost('');
        fetchTrips();
        fetchAssets();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to complete trip');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const isDriverOrManager = user?.role === 'Fleet Manager' || user?.role === 'Driver';


  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-white tracking-tight">Trips & Dispatch</h2>
    </div>
  );
};

export default Trips;
