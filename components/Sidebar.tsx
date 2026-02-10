
import React, { useState, useEffect } from 'react';
import { SectionType } from '../types';
import { ref, onValue } from 'firebase/database';
import { db } from '../services/firebase';
import { Language, translations } from '../services/translations';

interface SidebarProps {
  activeSection: SectionType;
  setActiveSection: (section: SectionType) => void;
  onLogout: () => void;
  isAuthenticated: boolean;
  userRole?: 'admin' | 'farmer';
  userName?: string;
  isDarkMode: boolean;
  toggleTheme: any;
  language: Language;
  setLanguage: (lang: Language) => void;
}

interface MenuItem {
  id: SectionType | 'logout';
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ 
  activeSection, 
  setActiveSection, 
  onLogout, 
  isAuthenticated, 
  userRole, 
  userName,
  language,
  setLanguage,
  isDarkMode
}) => {
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [isLangPickerOpen, setIsLangPickerOpen] = useState(false);
  const t = translations[language] || translations['en'];

  useEffect(() => {
    if (isAuthenticated && userRole === 'admin') {
      const messagesRef = ref(db, 'ecoSmartPoultry/messages');
      const unsubscribe = onValue(messagesRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          const count = Object.values(data).filter((m: any) => !m.isRead).length;
          setUnreadMessages(count);
        } else {
          setUnreadMessages(0);
        }
      }, (err) => {
        console.warn("Inquiry badge restricted.");
      });
      return () => unsubscribe();
    }
  }, [isAuthenticated, userRole]);

  const publicItems: MenuItem[] = [
    { id: 'home', label: t.home, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg> },
    { id: 'about', label: t.about, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
    { id: 'contact', label: t.contact, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg> }
  ];

  const privateItems: MenuItem[] = [
    { id: 'dashboard', label: t.dashboard, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> },
    { id: 'finance', label: t.finance, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> },
    { id: 'predictions', label: t.predictions, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14H11V21L20 10H13z" /></svg> },
    ...(userRole === 'admin' ? [
      { id: 'agreement' as SectionType, label: t.agreement, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> },
      { id: 'messages' as SectionType, label: t.messages, badge: unreadMessages > 0 ? unreadMessages : 0, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg> },
      { id: 'settings' as SectionType, label: t.personnelRegistry, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg> }
    ] : []),
    { id: 'logout', label: t.logout, icon: <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg> }
  ];

  const languages: { code: Language; label: string; flag: string }[] = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'rw', label: 'Kinyarwanda', flag: '🇷🇼' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'sw', label: 'Kiswahili', flag: '🇹🇿' }
  ];

  const currentLang = languages.find(l => l.code === language) || languages[0];

  return (
    <aside className="w-64 bg-[#020617] text-white flex flex-col h-screen shrink-0 border-r border-slate-900 font-sans print:hidden">
      <div className="p-8 pb-4">
        <h1 className="text-2xl font-black tracking-tight text-[#22c55e] italic">
          Eco-Smart
        </h1>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1 italic leading-tight">{t.authorizedHub}</p>
        
        {!isAuthenticated && (
          <div className="mt-10 mb-6 space-y-3">
             <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.selectLanguage}</p>
             <div className="relative">
               <button 
                 onClick={() => setIsLangPickerOpen(!isLangPickerOpen)}
                 className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl border transition-all shadow-lg ${isLangPickerOpen ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' : 'bg-white/5 border-slate-800 text-slate-300 hover:bg-white/10'}`}
               >
                  <div className="flex items-center space-x-3">
                     <span className="text-sm font-bold">{currentLang.code.toUpperCase()}</span>
                     <span className="text-xs font-black uppercase tracking-widest">{currentLang.label}</span>
                  </div>
                  <svg className={`w-4 h-4 transition-transform duration-300 ${isLangPickerOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M19 9l-7 7-7-7" /></svg>
               </button>

               {isLangPickerOpen && (
                 <div className="absolute top-full left-0 right-0 z-50 mt-2 p-1 bg-[#0f172a] border border-slate-800 rounded-2xl shadow-2xl animate-in slide-in-from-top-2 duration-300">
                    {languages.map(l => (
                      <button 
                        key={l.code}
                        onClick={() => {
                          setLanguage(l.code);
                          setIsLangPickerOpen(false);
                        }}
                        className={`w-full flex items-center space-x-3 px-4 py-3 rounded-xl transition-all ${language === l.code ? 'bg-emerald-500/20 text-emerald-400' : 'hover:bg-white/5 text-slate-400'}`}
                      >
                        <span className="text-base">{l.flag}</span>
                        <span className="text-[10px] font-black uppercase tracking-widest">{l.label}</span>
                      </button>
                    ))}
                 </div>
               )}
             </div>
          </div>
        )}

        {isAuthenticated && (
          <div className="mt-8 p-4 bg-white/5 border border-white/10 rounded-2xl animate-in fade-in zoom-in duration-500">
             <p className="text-[8px] font-black text-slate-500 uppercase tracking-[0.4em] mb-1 italic">Identity Verified</p>
             <div className="flex items-center space-x-3">
               <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]"></div>
               <p className="text-[10px] font-black tracking-widest text-emerald-400 uppercase italic">
                 {userRole?.toUpperCase()}
               </p>
             </div>
             <p className="text-[11px] font-bold text-slate-300 mt-2 truncate">{userName}</p>
          </div>
        )}
      </div>
      
      <nav className="flex-1 px-3 mt-4 space-y-1 overflow-y-auto custom-scrollbar">
        {(isAuthenticated ? privateItems : publicItems).map((item) => (
          <button
            key={item.id}
            onClick={() => {
              if (item.id === 'logout') {
                onLogout();
              } else {
                setActiveSection(item.id as SectionType);
              }
            }}
            className={`w-full flex items-center px-4 py-4 rounded-xl transition-all text-sm font-bold group relative ${
              item.id === 'logout'
                ? 'text-rose-500 hover:bg-rose-500/10 mt-4'
                : activeSection === item.id 
                  ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 shadow-lg' 
                  : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
            }`}
          >
            <span className={`mr-4 ${item.id === 'logout' ? 'text-rose-500' : activeSection === item.id ? 'text-emerald-400' : 'text-slate-600 group-hover:text-slate-400'}`}>
              {item.icon}
            </span>
            <span className="tracking-tight">{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-lg animate-pulse">
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-slate-900/50">
        {!isAuthenticated && (
          <button 
            onClick={() => setActiveSection('dashboard')}
            className="w-full flex items-center justify-center space-x-3 px-4 py-4 rounded-full bg-[#10b981] hover:bg-[#059669] text-white font-black text-[11px] uppercase tracking-widest transition-all shadow-xl active:scale-95 group"
          >
            <svg className="w-5 h-5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M11 16l4-4m0 0l-4-4m4 4H3" />
            </svg>
            <span>{t.login}</span>
          </button>
        )}
        <div className="text-slate-600 text-[10px] font-bold mt-6 leading-relaxed opacity-40 space-y-1 text-center font-sans">
          <p>© 2026 Eco-Smart Systems</p>
          <p className="uppercase tracking-widest text-[8px]">Authorized Only</p>
        </div>
      </div>
    </aside>
  );
};
