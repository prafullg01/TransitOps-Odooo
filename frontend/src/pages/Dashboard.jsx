import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import KPICard from '../components/KPICard';
import LiveMap from '../components/LiveMap';
import { 
  Truck, 
  MapPin, 
  DollarSign, 
  AlertTriangle,
  RotateCcw,
  CheckCircle,
  Activity
} from 'lucide-react';

const getContainerVariants = (shouldReduceMotion) => ({
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: shouldReduceMotion ? 0 : 0.1 }
  }
});

const getItemVariants = (shouldReduceMotion) => ({
  hidden: { opacity: shouldReduceMotion ? 1 : 0, y: shouldReduceMotion ? 0 : 30 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 200, damping: 20, duration: shouldReduceMotion ? 0.1 : undefined } }
});

const Dashboard = () => {
  const { token } = useAuth();
  const shouldReduceMotion = useReducedMotion();
  const containerVariants = getContainerVariants(shouldReduceMotion);
  const itemVariants = getItemVariants(shouldReduceMotion);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [region, setRegion] = useState('');
  const [vehicles, setVehicles] = useState([]);
  const [trips, setTrips] = useState([]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const url = region ? `/api/dashboard?region=${encodeURIComponent(region)}` : '/api/dashboard';
      const res = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
      const result = await res.json();
      setData(result);

      const [vehRes, tripsRes] = await Promise.all([
        fetch(region ? `/api/vehicles?home_depot=${encodeURIComponent(region)}` : '/api/vehicles', {
          headers: { 'Authorization': `Bearer ${token}` }
        }),
        fetch('/api/trips', { headers: { 'Authorization': `Bearer ${token}` } })
      ]);
      const vehList = await vehRes.json();
      const tripsList = await tripsRes.json();

      setVehicles(vehList);
      setTrips(tripsList);
    } catch (e) {
      console.error('Error fetching dashboard data:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) fetchData();
  }, [token, region]);

  const handleResolveAlert = async (alertId) => {
    try {
      const res = await fetch(`/api/dashboard/alerts/${alertId}/resolve`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchData();
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to resolve alert');
      }
    } catch (e) {
      console.error('Error resolving alert:', e);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex h-full items-center justify-center min-h-[50vh]">
        <motion.div 
          animate={{ rotate: 360 }} 
          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
          className="text-blue-500 bg-white p-4 rounded-2xl shadow-xl border border-slate-100"
        >
          <Activity size={32} />
        </motion.div>
      </div>
    );
  }

  const kpis = data?.kpis || {};
  const alerts = data?.alerts || [];

  return (
    <motion.div 
      variants={containerVariants} 
      initial="hidden" 
      animate="show" 
      className="max-w-7xl mx-auto space-y-8 pb-12"
    >
      {/* Cinematic Header */}
      <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b border-slate-200/60 pb-6 pt-2">
        <div className="max-w-2xl">
          <h2 className="text-4xl md:text-5xl font-extrabold text-slate-800 tracking-tighter leading-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-500">
            Fleet Intelligence
          </h2>
          <p className="text-slate-500 text-lg mt-3 font-medium">Real-time status overview and predictive anomaly detection.</p>
        </div>

        {/* Region Filter */}
        <div className="flex items-center gap-3 bg-white/80 p-2 rounded-2xl shadow-sm backdrop-blur-md border border-slate-200">
          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="bg-transparent text-slate-700 focus:outline-none focus:ring-0 px-3 py-1 font-bold cursor-pointer"
          >
            <option value="">All Regions</option>
            <option value="New York">New York</option>
            <option value="Chicago">Chicago</option>
            <option value="Los Angeles">Los Angeles</option>
            <option value="Houston">Houston</option>
            <option value="Atlanta">Atlanta</option>
            <option value="Mumbai">Mumbai</option>
            <option value="Delhi">Delhi</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Chennai">Chennai</option>
            <option value="Kolkata">Kolkata</option>
          </select>
          <button 
            onClick={fetchData} 
            className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-slate-600 transition-colors shadow-sm cursor-pointer"
            title="Refresh statistics"
          >
            <RotateCcw size={18} />
          </button>
        </div>
      </motion.div>

      {/* Grid Flow Dense Layout (Gapless Bento Grid concept) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 grid-flow-dense">
        
        {/* KPIs */}
        <div className="col-span-1 md:col-span-1 lg:col-span-1">
          <KPICard
            title="Utilization"
            value={kpis.vehicles ? `${kpis.vehicles.onTrip}/${kpis.vehicles.total}` : '0/0'}
            subtitle="Active / Total"
            icon={Truck}
            color="text-blue-500"
            delay={0.1}
          />
        </div>
        <div className="col-span-1 md:col-span-1 lg:col-span-1">
          <KPICard
            title="Status"
            value={kpis.vehicles ? `${kpis.vehicles.available} Avail` : '0 Avail'}
            subtitle={kpis.vehicles ? `${kpis.vehicles.inShop} Shop / ${kpis.vehicles.retired} Ret` : '0 Shop'}
            icon={MapPin}
            color="text-emerald-500"
            delay={0.2}
          />
        </div>
        <div className="col-span-1 md:col-span-1 lg:col-span-1">
          <KPICard
            title="Billed Rev"
            value={kpis.financials ? `₹${parseFloat(kpis.financials.revenue).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '₹0.00'}
            subtitle="Dispatched & Completed"
            icon={DollarSign}
            color="text-indigo-500"
            delay={0.3}
          />
        </div>
        <div className="col-span-1 md:col-span-1 lg:col-span-1">
          <KPICard
            title="Op Cost"
            value={kpis.financials ? `₹${parseFloat(kpis.financials.operationalCost).toLocaleString(undefined, { minimumFractionDigits: 2 })}` : '₹0.00'}
            subtitle="Fuel + Maintenance"
            icon={Activity}
            color="text-amber-500"
            delay={0.4}
          />
        </div>


      </div>
    </motion.div>
  );
};

export default Dashboard;
