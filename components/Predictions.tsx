
import React, { useState, useEffect, useMemo } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { ref, onValue } from 'firebase/database';
import { db } from '../services/firebase';
import { Language, translations } from '../services/translations';

interface HealthPredictionResult {
  riskLevel: string;
  riskPercentage: string;
  primaryThreat: string;
  recommendations: {
    label: string;
    currentValue: string;
    targetRange: string;
    status: 'optimal' | 'warning' | 'critical';
  }[];
}

interface HazardConfig {
  id: string;
  label: string;
  target: string;
  unit: string;
  max: number;
  type: 'nh3' | 'h2s' | 'co2' | 'temp' | 'hum' | 'ch4' | 'o2';
}

export const Predictions: React.FC<{ language: Language; isDarkMode: boolean }> = ({ language, isDarkMode }) => {
  const t = translations[language] || translations['en'];
  const [currentTelemetry, setCurrentTelemetry] = useState<any>(null);
  const [prediction, setPrediction] = useState<HealthPredictionResult | null>(null);
  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  const HAZARD_CONFIGS: HazardConfig[] = [
    { id: 'nh3', label: t.nh3 + ' Level', target: '< 25 PPM', unit: 'PPM', max: 100, type: 'nh3' },
    { id: 'h2s', label: t.h2s + ' Level', target: '< 10 PPM', unit: 'PPM', max: 50, type: 'h2s' },
    { id: 'co2', label: t.co2 + ' Level', target: '< 2500 PPM', unit: 'PPM', max: 5000, type: 'co2' },
    { id: 'ch4', label: t.ch4 + ' Level', target: '< 10 PPM', unit: 'PPM', max: 100, type: 'ch4' },
    { id: 'o2', label: t.o2 + ' Level', target: '20.9%', unit: '%', max: 25, type: 'o2' },
    { id: 'temp', label: t.temp + ' (Ambient)', target: '18-26°C', unit: '°C', max: 50, type: 'temp' },
    { id: 'hum', label: t.hum + ' Level', target: '50-70%', unit: '%', max: 100, type: 'hum' },
  ];

  useEffect(() => {
    const poultryRef = ref(db, 'ecoSmartPoultry');
    const unsubscribe = onValue(poultryRef, (snapshot) => {
      const rawData = snapshot.val();
      if (rawData) {
        let latestEntry = rawData;
        if (typeof rawData === 'object' && !rawData.temperature && !rawData.sensors) {
          const keys = Object.keys(rawData).sort().reverse();
          latestEntry = rawData[keys[0]];
        }
        setCurrentTelemetry({
          temp: latestEntry.sensors?.temperature ?? latestEntry.temperature ?? 0,
          hum: latestEntry.sensors?.humidity ?? latestEntry.humidity ?? 0,
          nh3: latestEntry.gas?.NH3 ?? latestEntry.NH3 ?? 0,
          co2: latestEntry.gas?.CO2 ?? latestEntry.CO2 ?? 0,
          ch4: latestEntry.gas?.CH4 ?? latestEntry.CH4 ?? 0,
          h2s: latestEntry.gas?.H2S ?? latestEntry.H2S ?? 0,
          o2: latestEntry.gas?.O2 ?? latestEntry.O2 ?? 20.9,
          timestamp: new Date().toLocaleString()
        });
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (cooldown > 0) {
      const timer = setInterval(() => setCooldown(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [cooldown]);

  const runAnalysis = async () => {
    if (!currentTelemetry || isThinking || cooldown > 0) return;
    
    setIsThinking(true);
    setError(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const prompt = `
        ROLE: Senior Avian Health Biologist & IoT Expert.
        TASK: Analyze real-time IoT telemetry from the farm and predict risks.
        
        CURRENT FARM DATA (FROM REAL-TIME DATABASE):
        - Ambient Temp: ${currentTelemetry.temp}°C
        - Humidity: ${currentTelemetry.hum}%
        - Ammonia (NH3): ${currentTelemetry.nh3}ppm
        - Carbon Dioxide (CO2): ${currentTelemetry.co2}ppm
        - Methane (CH4): ${currentTelemetry.ch4}ppm
        - Hydrogen Sulfide (H2S): ${currentTelemetry.h2s}ppm
        - Oxygen (O2): ${currentTelemetry.o2}%
        
        RULES:
        1. Base your riskLevel (Low, Moderate, High, Critical) ONLY on these values.
        2. riskPercentage must be a string like "45%".
        3. primaryThreat must be the most dangerous factor found.
        4. Return all text content in ${language}.
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview", 
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: { type: Type.STRING },
              riskPercentage: { type: Type.STRING },
              primaryThreat: { type: Type.STRING },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    currentValue: { type: Type.STRING },
                    targetRange: { type: Type.STRING },
                    status: { type: Type.STRING }
                  }
                }
              }
            },
            required: ["riskLevel", "riskPercentage", "primaryThreat", "recommendations"]
          }
        }
      });
      
      const result = JSON.parse(response.text.trim());
      setPrediction(result);
      setCooldown(15); 
    } catch (err: any) {
      setError(err.message || "Failed to generate AI forecast.");
    } finally {
      setIsThinking(false);
    }
  };

  const getStatusMeta = (val: number, type: string) => {
    let color = 'emerald';
    let status = language === 'rw' ? 'BIHAGIJE' : 'OPTIMAL';
    if (type === 'nh3') {
      if (val >= 45) { color = 'rose'; status = 'DANGER'; }
      else if (val >= 25) { color = 'amber'; status = 'WARNING'; }
    } else if (type === 'co2') {
      if (val >= 4000) { color = 'rose'; status = 'DANGER'; }
      else if (val >= 2500) { color = 'amber'; status = 'WARNING'; }
    } else if (type === 'o2') {
      if (val < 18) { color = 'rose'; status = 'LOW O2'; }
      else if (val < 20) { color = 'amber'; status = 'CAUTION'; }
    } else if (type === 'temp') {
      if (val > 32 || val < 15) { color = 'rose'; status = 'CRITICAL'; }
      else if (val > 26 || val < 18) { color = 'amber'; status = 'WARNING'; }
    } else if (type === 'hum') {
      if (val > 80 || val < 40) { color = 'rose'; status = 'CRITICAL'; }
      else if (val > 70 || val < 50) { color = 'amber'; status = 'WARNING'; }
    } else {
      if (val >= 20) { color = 'rose'; status = 'HIGH'; }
      else if (val >= 10) { color = 'amber'; status = 'MID'; }
    }
    const classes = {
      pills: isDarkMode ? `bg-${color}-900/20 text-${color}-400 border-${color}-500/30` : `bg-${color}-50 text-${color}-600 border-${color}-100`,
      bar: color === 'emerald' ? 'bg-emerald-500' : color === 'amber' ? 'bg-amber-500' : 'bg-rose-500',
      text: color === 'emerald' ? 'text-emerald-500' : color === 'amber' ? 'text-amber-500' : 'text-rose-500',
    };
    return { status, color, ...classes };
  };

  const themeClasses = {
    container: isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900',
    card: isDarkMode ? 'bg-slate-900 border-slate-800 shadow-2xl' : 'bg-white border-slate-100 shadow-sm',
    subtext: isDarkMode ? 'text-slate-500' : 'text-slate-400'
  };

  return (
    <div className={`max-w-[1200px] mx-auto space-y-10 animate-in fade-in duration-700 pb-24 font-sans transition-colors ${themeClasses.container}`}>
      
      <div className={`rounded-[3rem] p-10 md:p-14 text-white shadow-2xl relative overflow-hidden transition-all duration-700 ${isDarkMode ? 'bg-[#0f172a] border border-slate-800' : 'bg-[#002855]'}`}>
        <div className="relative z-10 space-y-10">
          
          <div className="space-y-6">
             <h1 className="text-4xl md:text-6xl font-black tracking-tight leading-none uppercase italic">{t.predictions}</h1>
             <p className="max-w-xl text-white/50 text-sm font-medium">
               {language === 'rw' ? "AI isuzuma imiterere y'ubworozi bwawe ishingiye ku bipimo bya sensor zihari muri database ako kanya." : "AI diagnostic engine analyzing your farm conditions directly from database sensors in real-time."}
             </p>
          </div>

          <div className="flex flex-col md:flex-row gap-6 items-center">
            <button 
              onClick={runAnalysis} 
              disabled={isThinking || !currentTelemetry || cooldown > 0} 
              className={`px-16 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.3em] shadow-2xl transition-all active:scale-95 disabled:opacity-50 ${isDarkMode ? 'bg-emerald-500 text-slate-950 hover:bg-emerald-400' : 'bg-[#22c55e] text-white hover:bg-emerald-500'}`}
            >
              {isThinking ? t.thinking : (cooldown > 0 ? `RE-SYNC IN ${cooldown}s` : t.execute)}
            </button>
            {currentTelemetry && (
               <div className="flex items-center space-x-3 text-white/40">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-[10px] font-black uppercase tracking-widest">{t.realTimeDataReady}</span>
               </div>
            )}
          </div>
        </div>
        
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] -mr-32 -mt-32"></div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-8">
          
          <div className={`p-8 rounded-[2.5rem] border transition-colors ${themeClasses.card}`}>
            <div className="flex items-center justify-between mb-6">
               <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 italic">{t.databaseSnapshot}</h4>
               <span className="text-[8px] font-black text-emerald-500 uppercase">{currentTelemetry?.timestamp}</span>
            </div>
            <div className="grid grid-cols-2 gap-4">
               {[
                 { l: t.temp, v: currentTelemetry?.temp, u: '°C' },
                 { l: t.hum, v: currentTelemetry?.hum, u: '%' },
                 { l: t.nh3, v: currentTelemetry?.nh3, u: 'ppm' },
                 { l: t.co2, v: currentTelemetry?.co2, u: 'ppm' }
               ].map((d, i) => (
                 <div key={i} className={`p-4 rounded-2xl border transition-all ${isDarkMode ? 'bg-slate-800/50 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>
                    <p className="text-[8px] font-black text-slate-500 uppercase mb-1">{d.l}</p>
                    <p className="text-sm font-black tracking-tight">{d.v?.toFixed(1)}{d.u}</p>
                 </div>
               ))}
            </div>
          </div>

          <div className={`p-10 rounded-[2.5rem] border relative overflow-hidden group min-h-[300px] flex flex-col justify-center transition-colors ${themeClasses.card}`}>
            <h3 className="text-xl font-black tracking-tight uppercase italic mb-8">{t.riskForecast}</h3>
            <div className="flex items-baseline space-x-4">
              <p className={`text-5xl font-black tracking-tighter ${isDarkMode ? 'text-emerald-400' : 'text-indigo-600'}`}>{prediction ? prediction.riskPercentage : '---'}</p>
              <p className={`text-lg font-black uppercase tracking-widest ${themeClasses.subtext}`}>{prediction ? prediction.riskLevel : (language === 'rw' ? 'Tegereza...' : 'Awaiting Scan')}</p>
            </div>
            {prediction && (
              <div className={`w-full h-3 rounded-full mt-6 overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                <div className={`h-full bg-emerald-500 shadow-[0_0_10px_#10b981]`} style={{ width: prediction.riskPercentage }}></div>
              </div>
            )}
            <div className="mt-10 pt-6 border-t border-slate-800/10">
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">{t.primaryThreatMatrix}</p>
              <p className="text-lg font-black italic">{prediction ? prediction.primaryThreat : (language === 'rw' ? 'Ndimo gusesengura...' : 'Analyzing database...')}</p>
            </div>
          </div>
        </div>

        <div className={`lg:col-span-7 p-10 rounded-[2.5rem] border shadow-sm space-y-10 transition-colors ${themeClasses.card}`}>
          <div className="flex items-center justify-between border-b pb-6 border-slate-800/10">
            <h3 className="text-xl font-black tracking-tight uppercase italic">{t.sensorHazardAudit}</h3>
            <div className="flex items-center space-x-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">{t.streamingLive}</span>
            </div>
          </div>
          
          <div className="space-y-10 max-h-[700px] overflow-y-auto custom-scrollbar pr-4">
            {HAZARD_CONFIGS.map((config) => {
              const val = currentTelemetry ? currentTelemetry[config.id] : 0;
              const meta = getStatusMeta(val, config.type);
              const progress = Math.min(100, (val / config.max) * 100);
              
              return (
                <div key={config.id} className="space-y-4 group">
                  <div className="flex justify-between items-end">
                    <div className="space-y-1">
                      <p className="text-[11px] font-black uppercase tracking-wider text-slate-500 group-hover:text-slate-300 transition-colors">{config.label}</p>
                      <p className={`text-[10px] font-black uppercase tracking-widest ${meta.text}`}>{meta.status}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-xl font-black tracking-tighter ${meta.text}`}>{val.toFixed(1)} {config.unit}</p>
                      <p className="text-[9px] font-bold text-slate-500 uppercase tracking-widest italic">Limit: {config.target}</p>
                    </div>
                  </div>
                  <div className={`h-2.5 rounded-full overflow-hidden ${isDarkMode ? 'bg-slate-800' : 'bg-slate-100'}`}>
                    <div 
                      className={`h-full ${meta.bar} transition-all duration-1000 ease-out shadow-[0_0_10px_rgba(0,0,0,0.2)]`} 
                      style={{ width: `${progress}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
