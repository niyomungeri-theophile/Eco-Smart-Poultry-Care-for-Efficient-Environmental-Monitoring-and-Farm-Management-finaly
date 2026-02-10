
import React, { useState, useEffect, useRef } from 'react';
import { ref, onValue, update } from 'firebase/database';
import { db } from '../services/firebase';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';
import { Language, translations } from '../services/translations';

const Gauge: React.FC<{ 
  val: number; 
  max: number; 
  label: string; 
  unit: string; 
  color: string;
  isDarkMode: boolean;
}> = ({ val, max, label, unit, color, isDarkMode }) => {
  const radius = 30; 
  const stroke = 3.5;
  const normalizedRadius = radius - stroke * 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  const percentage = Math.max(0, Math.min(100, (val / (max || 1)) * 100));
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center space-y-1.5 group transition-all duration-500">
      <div className="relative flex items-center justify-center">
        <div className={`absolute inset-0 rounded-full blur-lg opacity-0 group-hover:opacity-20 transition-opacity duration-700`} style={{ backgroundColor: color }}></div>
        <svg height={radius * 2} width={radius * 2} className="transform -rotate-90 relative z-10">
          <circle stroke={isDarkMode ? '#1e293b' : '#f1f5f9'} fill="transparent" strokeWidth={stroke} r={normalizedRadius} cx={radius} cy={radius} />
          <circle
            stroke={color}
            fill="transparent"
            strokeDasharray={circumference + ' ' + circumference}
            style={{ strokeDashoffset, transition: 'stroke-dashoffset 2s cubic-bezier(0.4, 0, 0.2, 1)' }}
            strokeWidth={stroke}
            strokeLinecap="round"
            r={normalizedRadius}
            cx={radius}
            cy={radius}
          />
        </svg>
        <div className="absolute flex flex-col items-center z-20 text-center">
          <span className={`text-[10px] font-black leading-none tracking-tighter ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            {val.toFixed(1)}
          </span>
          <span className="text-[5px] font-black text-slate-500 uppercase tracking-widest mt-0.5">{unit}</span>
        </div>
      </div>
      <p className={`text-[7px] font-black uppercase tracking-[0.15em] text-center transition-colors ${isDarkMode ? 'text-slate-500 group-hover:text-slate-300' : 'text-slate-400 group-hover:text-slate-600'}`}>
        {label}
      </p>
    </div>
  );
};

export const Dashboard: React.FC<{ language: Language; isDarkMode: boolean }> = ({ language, isDarkMode }) => {
  const [data, setData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [history, setHistory] = useState<any[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  
  const t = translations[language] || translations['en'];
  const USD_RATE = 1450; // Exchange rate: 1 USD = 1450 RWF

  useEffect(() => {
    const dbRef = ref(db, 'ecoSmartPoultry');
    const unsubscribe = onValue(dbRef, (snapshot) => {
      const val = snapshot.val();
      if (val) {
        setData(val);
        setHistory(prev => {
          const now = new Date();
          const point = { 
            time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
            temp: val.sensors?.temperature ?? val.temperature ?? 0,
            hum: val.sensors?.humidity ?? val.humidity ?? 0,
            voltage: val.power?.voltage ?? 0,
            current: val.power?.current ?? 0,
            nh3: val.gas?.NH3 ?? val.NH3 ?? 0,
            co2: val.gas?.CO2 ?? val.CO2 ?? 0,
            ch4: val.gas?.CH4 ?? val.CH4 ?? 0,
            o2: val.gas?.O2 ?? val.O2 ?? 20.9,
            h2s: val.gas?.H2S ?? val.H2S ?? 0
          };
          const updated = [...prev, point];
          return updated.length > 50 ? updated.slice(updated.length - 50) : updated;
        });
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSyncDatabase = async () => {
    setIsSyncing(true);
    try {
      await update(ref(db, 'ecoSmartPoultry/power'), {
        voltage: data?.power?.voltage || 13.14,
        current: data?.power?.current || 2.9,
        source: data?.power?.source || "Solar Array",
        totalEnergy_kWh: data?.power?.totalEnergy_kWh || 0.45,
        cost_RWF: data?.power?.cost_RWF || 250
      });
      alert("Database structure synced successfully!");
    } catch (err) {
      alert("Sync failed!");
    } finally {
      setIsSyncing(false);
    }
  };

  if (loading) return (
    <div className="h-[70vh] flex flex-col items-center justify-center space-y-4">
      <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
      <p className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-500">{t.scanning}</p>
    </div>
  );

  const power = data?.power || {};
  const sensors = data?.sensors || {};
  const gas = data?.gas || {};
  const costRwf = parseFloat(power.cost_RWF || 0);
  const costUsd = costRwf / USD_RATE;

  return (
    <div className={`space-y-8 font-sans pb-24 transition-colors duration-500 ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      
      {/* 1. POWER HUB - ENHANCED SIZE FOR ENERGY AND COST */}
      <div className={`relative p-1 md:p-1.5 rounded-[4rem] border-2 transition-all overflow-hidden ${isDarkMode ? 'bg-[#0f172a] border-emerald-500/20 shadow-2xl' : 'bg-white border-emerald-100 shadow-xl'}`}>
         <div className={`rounded-[3.5rem] p-10 md:p-14 flex flex-col lg:flex-row justify-between items-center gap-14 relative overflow-hidden ${isDarkMode ? 'bg-gradient-to-br from-[#050b18] to-slate-900' : 'bg-gradient-to-br from-white to-emerald-50/30'}`}>
            
            {/* Source and Power Details */}
            <div className="flex flex-col items-center lg:items-start space-y-10 relative z-10 text-center lg:text-left">
               <div className="flex items-center space-x-6">
                  <div className={`w-24 h-24 rounded-[2.5rem] flex items-center justify-center border-2 ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.1)]' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
                     <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14H11V21L20 10H13z" /></svg>
                  </div>
                  <div>
                     <p className="text-[10px] font-black uppercase tracking-[0.6em] text-emerald-500 italic mb-1">{t.powerSource}</p>
                     <h2 className={`text-4xl lg:text-5xl font-black tracking-tighter uppercase ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {power.source || t.scanning}
                     </h2>
                  </div>
               </div>
               
               <div className="flex items-center space-x-12">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.voltage}</span>
                    <span className={`text-3xl font-black ${isDarkMode ? 'text-cyan-400' : 'text-cyan-600'}`}>{parseFloat(power.voltage || 0).toFixed(2)}<span className="text-sm ml-1 opacity-60">V</span></span>
                  </div>
                  <div className="w-[2px] h-12 bg-slate-800/30"></div>
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">{t.current}</span>
                    <span className={`text-3xl font-black ${isDarkMode ? 'text-amber-400' : 'text-amber-600'}`}>{parseFloat(power.current || 0).toFixed(2)}<span className="text-sm ml-1 opacity-60">A</span></span>
                  </div>
               </div>
            </div>

            {/* Main Metrics: Energy & Cost (Enlarged) */}
            <div className="flex flex-col md:flex-row items-center space-y-12 md:space-y-0 md:space-x-20 relative z-10">
               {/* ENERGY CONSUMED */}
               <div className="text-center md:text-right space-y-2 group transition-transform duration-500 hover:scale-105">
                  <p className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-500 italic mb-2">{t.energy}</p>
                  <div className="flex items-baseline justify-center md:justify-end space-x-4">
                     <span className={`text-7xl md:text-9xl font-black tracking-tighter drop-shadow-[0_0_30px_rgba(16,185,129,0.2)] ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                        {parseFloat(power.totalEnergy_kWh || 0).toFixed(3)}
                     </span>
                     <span className="text-2xl font-black text-slate-500 tracking-tight">kWh</span>
                  </div>
               </div>
               
               {/* TOTAL COST */}
               <div className="text-center md:text-right space-y-3 border-l-2 border-slate-800/20 pl-12 md:pl-20 min-w-[280px] group transition-transform duration-500 hover:scale-105">
                  <p className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-500 italic mb-2">{t.cost}</p>
                  
                  {/* RWF Display */}
                  <div className="flex items-baseline justify-center md:justify-end space-x-3">
                     <span className={`text-5xl md:text-7xl font-black tracking-tighter drop-shadow-[0_0_30px_rgba(255,255,255,0.1)] ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                        {costRwf.toLocaleString()}
                     </span>
                     <span className="text-sm font-black text-slate-500 uppercase tracking-widest">RWF</span>
                  </div>

                  {/* USD Display */}
                  <div className={`flex items-baseline justify-center md:justify-end space-x-3 pt-3 mt-2 border-t-2 ${isDarkMode ? 'border-slate-800/50' : 'border-slate-100'}`}>
                     <span className={`text-2xl md:text-4xl font-black tracking-tight ${isDarkMode ? 'text-emerald-400/80' : 'text-emerald-600'}`}>
                        {costUsd.toFixed(2)}
                     </span>
                     <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">USD</span>
                  </div>
               </div>
            </div>

            {/* Background Decorative Element */}
            <div className="absolute -bottom-20 -right-20 w-80 h-80 bg-emerald-500/5 rounded-full blur-[100px] pointer-events-none"></div>
         </div>
      </div>

      {/* 2. ATMOSPHERIC MATRIX */}
      <div className={`p-10 rounded-[4rem] border transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="flex items-center justify-between mb-10 border-b border-slate-800/10 pb-6 px-4">
             <h3 className="text-[11px] font-black uppercase tracking-[0.5em] text-slate-500 italic">{t.atmosphericAnalysis}</h3>
             <button 
               onClick={handleSyncDatabase}
               className="text-[9px] font-black text-emerald-500 uppercase tracking-widest hover:underline"
             >
               {isSyncing ? t.thinking : t.initializeGrid}
             </button>
          </div>
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-6 md:gap-8">
            <Gauge val={sensors.temperature || 0} max={50} label={t.temp} unit="°C" color="#f97316" isDarkMode={isDarkMode} />
            <Gauge val={sensors.humidity || 0} max={100} label={t.hum} unit="%" color="#3b82f6" isDarkMode={isDarkMode} />
            <Gauge val={gas.NH3 || 0} max={100} label={t.nh3} unit="PPM" color="#f59e0b" isDarkMode={isDarkMode} />
            <Gauge val={gas.CO2 || 0} max={5000} label={t.co2} unit="PPM" color="#8b5cf6" isDarkMode={isDarkMode} />
            <Gauge val={gas.O2 || 20.9} max={25} label={t.o2} unit="%" color="#0ea5e9" isDarkMode={isDarkMode} />
            <Gauge val={gas.CH4 || 0} max={100} label={t.ch4} unit="PPM" color="#ec4899" isDarkMode={isDarkMode} />
            <Gauge val={gas.H2S || 0} max={50} label={t.h2s} unit="PPM" color="#ef4444" isDarkMode={isDarkMode} />
          </div>
      </div>

      {/* ANALYTICS CHART */}
      <div className={`p-10 rounded-[4rem] border shadow-sm transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
        <div className="flex items-center justify-between mb-6 px-4">
           <h3 className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-500 italic">{t.biologicalTrendAnalysis}</h3>
        </div>
        <div className="h-[450px] w-full pt-6">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f97316" stopOpacity={0.1}/><stop offset="95%" stopColor="#f97316" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorHum" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorVoltage" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#22d3ee" stopOpacity={0.1}/><stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#fbbf24" stopOpacity={0.1}/><stop offset="95%" stopColor="#fbbf24" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorNh3" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.1}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.1}/><stop offset="95%" stopColor="#8b5cf6" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorO2" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.1}/><stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorCh4" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ec4899" stopOpacity={0.1}/><stop offset="95%" stopColor="#ec4899" stopOpacity={0}/></linearGradient>
                <linearGradient id="colorH2s" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#ef4444" stopOpacity={0.1}/><stop offset="95%" stopColor="#ef4444" stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDarkMode ? '#1e293b' : '#f1f5f9'} />
              <XAxis dataKey="time" hide />
              <YAxis tick={{fontSize: 9, fontWeight: 900, fill: '#64748b'}} width={45} axisLine={false} tickLine={false} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: isDarkMode ? '#0f172a' : '#fff', 
                  border: 'none', 
                  borderRadius: '1.5rem', 
                  fontSize: '9px', 
                  fontWeight: '900',
                  boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
                  color: isDarkMode ? '#fff' : '#000'
                }} 
              />
              <Area type="monotone" dataKey="temp" name={`${t.temp} (°C)`} stroke="#f97316" strokeWidth={3} fillOpacity={1} fill="url(#colorTemp)" />
              <Area type="monotone" dataKey="hum" name={`${t.hum} (%)`} stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorHum)" />
              <Area type="monotone" dataKey="voltage" name={`${t.voltage} (V)`} stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorVoltage)" />
              <Area type="monotone" dataKey="current" name={`${t.current} (A)`} stroke="#fbbf24" strokeWidth={3} fillOpacity={1} fill="url(#colorCurrent)" />
              <Area type="monotone" dataKey="nh3" name={`${t.nh3} (NH3)`} stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#colorNh3)" />
              <Area type="monotone" dataKey="co2" name={`${t.co2} (CO2)`} stroke="#8b5cf6" strokeWidth={2} fillOpacity={1} fill="url(#colorCo2)" />
              <Area type="monotone" dataKey="o2" name={`${t.o2} (O2)`} stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#colorO2)" />
              <Area type="monotone" dataKey="ch4" name={`${t.ch4} (CH4)`} stroke="#ec4899" strokeWidth={2} fillOpacity={1} fill="url(#colorCh4)" />
              <Area type="monotone" dataKey="h2s" name={`${t.h2s} (H2S)`} stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorH2s)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
