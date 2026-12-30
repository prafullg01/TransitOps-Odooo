import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Download, Fuel, Percent, Wallet, LineChart, ArrowUpDown } from 'lucide-react';

const Reports = () => {
  const { token } = useAuth();
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeReport, setActiveReport] = useState('fuel_eff');
  const [sortField, setSortField] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');

  const fetchReports = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/reports', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const reports = await res.json();
      setData(reports);
    } catch (e) {
      console.error('Error fetching reports:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (token) {
      fetchReports();
    }
  }, [token]);

  const handleSort = (field) => {
    const isAsc = sortField === field && sortOrder === 'asc';
    setSortOrder(isAsc ? 'desc' : 'asc');
    setSortField(field);
  };

  const getSortedData = () => {
    if (!sortField) return data;

    return [...data].sort((a, b) => {
      let valA, valB;
      
      // Access nested fields
      if (activeReport === 'fuel_eff') {
        valA = a.fuel[sortField];
        valB = b.fuel[sortField];
      } else if (activeReport === 'utilization') {
        valA = a.utilization[sortField];
        valB = b.utilization[sortField];
      } else if (activeReport === 'costs') {
        valA = a.costs[sortField];
        valB = b.costs[sortField];
      } else if (activeReport === 'roi') {
        valA = a.roi[sortField];
        valB = b.roi[sortField];
      }

      // Handle simple string fallback (like vehicle name)
      if (sortField === 'make' || sortField === 'license_plate') {
        valA = a[sortField];
        valB = b[sortField];
      }

      if (valA === undefined) return 1;
      if (valB === undefined) return -1;

      if (typeof valA === 'string') {
        return sortOrder === 'asc' 
          ? valA.localeCompare(valB) 
          : valB.localeCompare(valA);
      } else {
        return sortOrder === 'asc' ? valA - valB : valB - valA;
      }
    });
  };

  const exportCSV = () => {
    let headers = [];
    let rows = [];
    let filename = '';

    if (activeReport === 'fuel_eff') {
      filename = 'fuel_efficiency_report.csv';
      headers = ['Vehicle', 'License Plate', 'Total Distance (km)', 'Total Fuel (L)', 'Efficiency (km/L)'];
      rows = data.map(r => [
        `"${r.make} ${r.model}"`,
        r.license_plate,
        r.fuel.total_distance,
        r.fuel.total_fuel,
        r.fuel.efficiency
      ]);
    } else if (activeReport === 'utilization') {
      filename = 'fleet_utilization_report.csv';
      headers = ['Vehicle', 'License Plate', 'Total Trips', 'Estimated Active Days', 'Utilization %'];
      rows = data.map(r => [
        `"${r.make} ${r.model}"`,
        r.license_plate,
        r.utilization.trips_count,
        r.utilization.days_on_trips,
        r.utilization.percentage
      ]);
    } else if (activeReport === 'costs') {
      filename = 'operational_costs_report.csv';
      headers = ['Vehicle', 'License Plate', 'Fuel Cost (₹)', 'Maintenance Cost (₹)', 'Total Operational Cost (₹)'];
      rows = data.map(r => [
        `"${r.make} ${r.model}"`,
        r.license_plate,
        r.costs.fuel_cost,
        r.costs.maintenance_cost,
        r.costs.operational_cost
      ]);
    } else if (activeReport === 'roi') {
      filename = 'vehicle_roi_report.csv';
      headers = ['Vehicle', 'License Plate', 'Revenue (₹)', 'Operational Cost (₹)', 'Acquisition Cost (₹)', 'ROI Ratio'];
      rows = data.map(r => [
        `"${r.make} ${r.model}"`,
        r.license_plate,
        r.roi.revenue,
        r.roi.operational_cost,
        r.roi.acquisition_cost,
        r.roi.roi_value
      ]);
    }

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const sortedData = getSortedData();

  return (
    <div className="space-y-6">
      
      {/* Top Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Fleet Reports & Analytics</h2>
          <p className="text-slate-400 text-sm mt-1">Exportable aggregated metrics and cost breakdowns</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2.5 rounded-xl transition-colors text-sm cursor-pointer shadow-md"
        >
          <Download size={16} />
          <span>Export to CSV</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <button
          onClick={() => { setActiveReport('fuel_eff'); setSortField(''); }}
          className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
            activeReport === 'fuel_eff'
              ? 'bg-blue-600/10 border-blue-500 text-blue-400'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850'
          }`}
        >
          <div className="p-2 bg-slate-950 rounded-lg text-blue-400 border border-slate-800">
            <Fuel size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold block">Fuel</span>
            <span className="text-xs font-semibold text-white block mt-0.5">Efficiency (km/L)</span>
          </div>
        </button>

        <button
          onClick={() => { setActiveReport('utilization'); setSortField(''); }}
          className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
            activeReport === 'utilization'
              ? 'bg-blue-600/10 border-blue-500 text-blue-400'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850'
          }`}
        >
          <div className="p-2 bg-slate-950 rounded-lg text-blue-400 border border-slate-800">
            <Percent size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold block">Utilization</span>
            <span className="text-xs font-semibold text-white block mt-0.5">Fleet Usage %</span>
          </div>
        </button>

        <button
          onClick={() => { setActiveReport('costs'); setSortField(''); }}
          className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
            activeReport === 'costs'
              ? 'bg-blue-600/10 border-blue-500 text-blue-400'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850'
          }`}
        >
          <div className="p-2 bg-slate-950 rounded-lg text-blue-400 border border-slate-800">
            <Wallet size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold block">Operational</span>
            <span className="text-xs font-semibold text-white block mt-0.5">Cost Breakdown</span>
          </div>
        </button>

        <button
          onClick={() => { setActiveReport('roi'); setSortField(''); }}
          className={`flex items-center gap-3 p-4 rounded-xl border text-left transition-colors ${
            activeReport === 'roi'
              ? 'bg-blue-600/10 border-blue-500 text-blue-400'
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:bg-slate-850'
          }`}
        >
          <div className="p-2 bg-slate-950 rounded-lg text-blue-400 border border-slate-800">
            <LineChart size={18} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold block">Financial</span>
            <span className="text-xs font-semibold text-white block mt-0.5">Vehicle ROI %</span>
          </div>
        </button>
      </div>


    </div>
  );
};

export default Reports;
