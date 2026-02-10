
import React from 'react';

export const About: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const team = [
    {
      id: 1,
      name: 'ENG. THEOPHILE NIYOMWUNGERI',
      role: 'CEO & FOUNDER',
      desc: 'Expert in Embedded Systems & IoT Automation.',
      img: 'https://media.licdn.com/dms/image/v2/D4E03AQE1_fQ_tG8t9Q/profile-displayphoto-shrink_800_800/profile-displayphoto-shrink_800_800/0/1723708455581?e=1744848000&v=beta&t=W7DqI5I9fU-3p2e-9p2e-9p2e-9p2e-9p2e-9p2e-9p2e'
    },
    {
      id: 2,
      name: 'DR. SARAH MUKAMANA',
      role: 'VETERINARY AI CONSULTANT',
      desc: 'Specialist in avian health diagnostics.',
      img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1976&auto=format&fit=crop'
    },
    {
      id: 3,
      name: 'ISAAC HABIMANA',
      role: 'LEAD FULL-STACK DEVELOPER',
      desc: 'Cloud architecture and real-time data sync.',
      img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1974&auto=format&fit=crop'
    }
  ];

  return (
    <div className={`max-w-7xl mx-auto space-y-24 animate-in fade-in duration-700 pb-32 font-sans transition-colors ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'}`}>
      <div className={`rounded-[2.5rem] px-16 py-20 text-white text-center shadow-2xl relative overflow-hidden w-full ${isDarkMode ? 'bg-slate-900 border border-slate-800' : 'bg-[#005187]'}`}>
        <h1 className="text-4xl font-black uppercase tracking-tight italic relative z-10">ABOUT ECO-SMART POULTRY</h1>
        <p className="max-w-3xl mx-auto mt-6 text-base font-medium opacity-90 relative z-10 leading-relaxed">
          Empowering modern farmers with real-time environmental monitoring and financial analytics 
          to achieve sustainable and profitable poultry management.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-6xl mx-auto">
        {team.map((member) => (
          <div key={member.id} className="flex flex-col items-center text-center space-y-6">
            <div className="w-40 h-40 rounded-full overflow-hidden border-4 border-emerald-500/20 shadow-xl group transition-all">
              <img src={member.img} alt={member.name} className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
            </div>
            <div className="space-y-2">
              <h4 className="text-base font-black uppercase tracking-tight italic">{member.name}</h4>
              <p className="text-[10px] font-black uppercase tracking-widest text-emerald-500">{member.role}</p>
              <p className={`text-xs font-medium leading-relaxed max-w-[220px] mx-auto ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{member.desc}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
