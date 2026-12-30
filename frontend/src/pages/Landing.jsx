import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Truck, ShieldCheck, Activity, Globe2, ArrowRight } from 'lucide-react';

const Landing = () => {
  return (
    <div className="min-h-screen bg-[#F0F4F8] p-4 md:p-8 font-sans selection:bg-blue-600 selection:text-white flex flex-col items-center">
      
      {/* Simple Pill Navbar */}
      <nav className="w-full max-w-6xl bg-white rounded-full px-6 py-4 flex justify-between items-center shadow-sm border border-slate-100 mb-8">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 p-2 rounded-full text-white">
            <Truck size={20} />
          </div>
          <span className="font-display font-bold text-xl text-slate-800">
            TransitOps
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="bg-slate-900 text-white px-6 py-2 rounded-full text-sm font-bold hover:bg-slate-800 transition-colors">
            Login
          </Link>
        </div>
      </nav>

      {/* Main Bento Grid Container */}
      <main className="w-full max-w-6xl grid grid-cols-1 md:grid-cols-4 lg:grid-cols-12 gap-6 auto-rows-[minmax(180px,auto)]">
        
        {/* HERO CARD - Spans 8 cols */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="col-span-1 md:col-span-4 lg:col-span-8 row-span-2 bg-white rounded-[2rem] p-10 flex flex-col justify-between shadow-sm border border-slate-100 overflow-hidden relative"
        >
          <div className="relative z-10 max-w-lg">
            <span className="inline-block px-4 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-bold uppercase tracking-wider mb-6">
              Fleet Management System
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-bold text-slate-900 leading-tight mb-6">
              Orchestrate your fleet with simplicity.
            </h1>
            <p className="text-slate-500 text-lg mb-8">
              The modern backbone of logistics. Live telemetry, automated dispatching, and global asset tracking in one unified interface.
            </p>
            <Link to="/login" className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-full font-bold hover:bg-blue-700 transition-colors w-max">
              Get Started <ArrowRight size={18} />
            </Link>
          </div>

          {/* Contextual Hero SVG (Abstract Logistics Route) */}
          <svg className="absolute right-[-10%] bottom-[-10%] w-[60%] h-[120%] opacity-20 pointer-events-none" viewBox="0 0 400 400" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M50 350 C 100 200, 200 300, 350 50" stroke="#3b82f6" strokeWidth="12" strokeLinecap="round" strokeDasharray="20 20"/>
            <circle cx="50" cy="350" r="24" fill="#3b82f6"/>
            <circle cx="350" cy="50" r="32" fill="#3b82f6"/>
            <rect x="180" y="240" width="80" height="80" rx="20" fill="#cbd5e1"/>
          </svg>
        </motion.div>

        {/* STAT 1 - Spans 4 cols */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="col-span-1 md:col-span-2 lg:col-span-4 bg-slate-900 rounded-[2rem] p-8 flex flex-col justify-center items-start shadow-sm border border-slate-800 relative overflow-hidden"
        >
          <div className="absolute top-[-20%] right-[-10%] w-48 h-48 bg-blue-500/20 rounded-full blur-[40px]"></div>
          <Activity size={32} className="text-blue-400 mb-6" />
          <h3 className="text-5xl font-display font-bold text-white mb-2">99.9%</h3>
          <p className="text-slate-400 font-medium">Uptime Reliability</p>
        </motion.div>

        {/* STAT 2 - Spans 4 cols */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="col-span-1 md:col-span-2 lg:col-span-4 bg-blue-50 rounded-[2rem] p-8 flex flex-col justify-center items-start shadow-sm border border-blue-100"
        >
          <Globe2 size={32} className="text-blue-600 mb-6" />
          <h3 className="text-5xl font-display font-bold text-blue-900 mb-2">10k+</h3>
          <p className="text-blue-600/80 font-medium">Active Vehicles Tracked</p>
        </motion.div>


      </main>
    </div>
  );
};

export default Landing;
