
import React from 'react';
import { Language, translations } from '../services/translations';

interface HomeProps {
  language: Language;
  isDarkMode: boolean;
}

export const Home: React.FC<HomeProps> = ({ language, isDarkMode }) => {
  const t = translations[language];
  
  return (
    <div className={`space-y-16 animate-in fade-in duration-700 pb-32 transition-colors ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      
      {/* Hero Banner */}
      <div className={`relative h-[500px] md:h-[600px] rounded-[2.5rem] overflow-hidden shadow-2xl group border transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-[#2b44ff] border-slate-50'}`}>
        <div className={`absolute inset-0 z-0 transition-opacity duration-1000 ${isDarkMode ? 'bg-gradient-to-br from-[#0f172a] via-[#1e293b] to-[#020617]' : 'bg-gradient-to-br from-[#2b44ff] via-[#3b82f6] to-[#6366f1]'}`}>
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '40px 40px' }}></div>
        </div>

        <div className="relative z-10 h-full flex flex-col items-center justify-center px-8 md:px-20 text-center space-y-8">
          <div className="flex flex-col items-center space-y-4">
             <div className="px-5 py-2 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                <p className="text-[10px] font-black uppercase tracking-[0.5em] text-white">{t.advancedBiosecurity}</p>
             </div>
             <h1 className="text-4xl md:text-7xl font-black tracking-tight text-white leading-tight max-w-5xl whitespace-pre-wrap">
               {t.heroTitle}
             </h1>
          </div>
          
          <p className="text-white/80 max-w-2xl text-base md:text-xl font-medium leading-relaxed">
            {t.heroDesc}
          </p>
          
          <div className="flex flex-col sm:flex-row gap-6 pt-4">
            <button className={`font-black px-12 py-5 rounded-2xl transition-all uppercase text-xs tracking-[0.2em] shadow-2xl active:scale-95 ${isDarkMode ? 'bg-[#34d399] text-slate-950 hover:bg-[#10b981]' : 'bg-white text-[#2b44ff] hover:bg-slate-50 shadow-blue-900/40'}`}>
              {t.startTrial}
            </button>
            <button className="bg-transparent border-2 border-white text-white font-black px-12 py-5 rounded-2xl hover:bg-white/10 transition-all uppercase text-xs tracking-[0.2em] active:scale-95">
              {t.demo}
            </button>
          </div>
        </div>
      </div>

      {/* Trust Bar */}
      <div className="flex flex-wrap justify-center gap-6 md:gap-10 text-slate-500 font-black text-[10px] uppercase tracking-[0.3em]">
        {[
          { label: t.hatchRate, icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' },
          { label: t.monitoring, icon: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z' },
          { label: t.roi, icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
          { label: t.farms, icon: 'M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2-2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4' },
          { label: t.accuracy, icon: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z' }
        ].map((item, i) => (
          <span key={i} className={`flex items-center space-x-3 px-8 py-5 rounded-2xl border transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800 shadow-xl' : 'bg-white border-slate-100 shadow-sm'}`}>
            <svg className={`w-5 h-5 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-500'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d={item.icon} /></svg>
            <span className={`font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>{item.label}</span>
          </span>
        ))}
      </div>

      <div className="text-center space-y-6 pt-10">
        <h2 className={`text-5xl font-black tracking-tight uppercase transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
          {t.solutionsTitle.split(' ')[0]} <span className={`${isDarkMode ? 'text-emerald-400' : 'text-[#2b44ff]'}`}>{t.solutionsTitle.split(' ').slice(1).join(' ')}</span>
        </h2>
        <p className={`max-w-2xl mx-auto font-bold text-lg leading-relaxed transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{t.solutionsDesc}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
        {[
          { title: t.analyticsTitle, desc: t.analyticsDesc, color: isDarkMode ? 'border-indigo-400' : 'border-blue-500', icon: '📈' },
          { title: t.cloudTitle, desc: t.cloudDesc, color: isDarkMode ? 'border-emerald-400' : 'border-indigo-500', icon: '☁️' },
          { title: t.envTitle, desc: t.envDesc, color: isDarkMode ? 'border-rose-400' : 'border-emerald-500', icon: '🌡️' }
        ].map((item, idx) => (
          <div key={idx} className={`p-12 rounded-[2.5rem] shadow-lg border-t-8 ${item.color} space-y-6 hover:translate-y-[-12px] transition-all border-x border-b group ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-50'}`}>
            <div className={`text-5xl w-20 h-20 flex items-center justify-center rounded-2xl border transition-colors group-hover:scale-110 ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-100'}`}>{item.icon}</div>
            <h3 className={`text-2xl font-black uppercase tracking-tight transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{item.title}</h3>
            <p className={`leading-relaxed font-bold text-base transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{item.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
};
