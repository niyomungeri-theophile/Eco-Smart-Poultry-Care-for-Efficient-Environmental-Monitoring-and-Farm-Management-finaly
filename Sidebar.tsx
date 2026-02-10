
import React, { useState, useEffect } from 'react';
import { SectionType } from './types';
// Fix: Use modular database functions
import { ref, onValue } from 'firebase/database';
import { db } from './services/firebase';

interface SidebarProps {
  activeSection: SectionType;
  setActiveSection: (section: SectionType) => void;
  onLogout: () => void;
  isAuthenticated: boolean;
  userRole?: 'admin' | 'farmer';
}

interface MenuItem {
  id: SectionType;
  label: string;
  icon: React.ReactNode;
  badge?: number;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeSection, setActiveSection, onLogout, isAuthenticated, userRole }) => {
  const [unreadMessages, setUnreadMessages] = useState(0);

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
        console.warn("Inquiry badge restricted by permissions.");
      });
      return () => unsubscribe();
    }
  }, [isAuthenticated, userRole]);

  const publicItems: MenuItem[] = [
    { 
      id: 'home' as SectionType, 
      label: 'Home', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
      )
    },
    { 
      id: 'about' as SectionType, 
      label: 'About Us', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
      )
    },
    { 
      id: 'contact' as SectionType, 
      label: 'Contact', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
      )
    }
  ];

  const privateItems: MenuItem[] = [
    { 
      id: 'dashboard' as SectionType, 
      label: 'Live Monitor', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>
      )
    },
    { 
      id: 'finance' as SectionType, 
      label: 'Financials', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>
      )
    },
    ...(userRole === 'admin' ? [{ 
      id: 'agreement' as SectionType, 
      label: 'Agreement Form', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
      )
    } as MenuItem] : []),
    ...(userRole === 'admin' ? [{ 
      id: 'messages' as SectionType, 
      label: 'Inquiries', 
      badge: unreadMessages > 0 ? unreadMessages : 0,
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
      )
    } as MenuItem] : []),
    ...(userRole === 'admin' ? [{ 
      id: 'settings' as SectionType, 
      label: 'Settings', 
      icon: (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924-1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
      )
    } as MenuItem] : [])
  ];

  const currentItems = isAuthenticated ? privateItems : publicItems;

  return (
    <aside className="w-64 bg-[#020617] text-white flex flex-col h-screen shrink-0 border-r border-slate-900 font-sans print:hidden">
      <div className="p-8 pb-10">
        <h1 className="text-2xl font-black tracking-tight text-[#22c55e]">
          Eco-Smart
        </h1>
        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mt-1">Authorized Hub</p>
        
        {isAuthenticated && (
          <div className="mt-4 p-3 bg-white/5 border border-white/10 rounded-2xl">
             <p className="text-[7px] font-black text-slate-500 uppercase tracking-[0.3em] mb-1">Access Role</p>
             <p className={`text-xs font-black tracking-tight ${userRole === 'admin' ? 'text-emerald-400' : 'text-blue-400'}`}>
               {userRole?.toUpperCase() || 'USER'}
             </p>
          </div>
        )}
      </div>
      
      <nav className="flex-1 px-3 space-y-1">
        {currentItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id)}
            className={`w-full flex items-center px-4 py-3.5 rounded-xl transition-all text-sm font-bold group relative ${
              activeSection === item.id 
                ? 'bg-emerald-600/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/5' 
                : 'text-slate-500 hover:text-slate-300 hover:bg-slate-800/30'
            }`}
          >
            <span className={`mr-4 ${activeSection === item.id ? 'text-emerald-400' : 'text-slate-600 group-hover:text-slate-400'}`}>{item.icon}</span>
            <span className="tracking-tight">{item.label}</span>
            {typeof item.badge === 'number' && item.badge > 0 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full shadow-lg animate-pulse">
                {item.badge}
              </span>
            )}
          </button>
        ))}
        <div className="h-[1px] bg-slate-900/50 mx-3 my-4"></div>
      </nav>

      <div className="p-6 border-t border-slate-900/50">
        {isAuthenticated ? (
          <button
            onClick={onLogout}
            className="w-full flex items-center px-4 py-3 rounded-xl text-slate-500 hover:bg-rose-500/10 hover:text-rose-400 transition-all text-[10px] font-black uppercase tracking-widest mb-4"
          >
            <svg className="w-4 h-4 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            End Session
          </button>
        ) : (
          <button
            onClick={() => setActiveSection('dashboard')}
            className={`w-full flex items-center px-4 py-3 rounded-xl transition-all text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-emerald-400 hover:bg-emerald-500/5 mb-4 border border-transparent hover:border-emerald-500/20`}
          >
            <svg className="w-4 h-4 mr-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Member Login
          </button>
        )}
        <div className="text-slate-600 text-[10px] font-bold leading-relaxed opacity-40 px-4">
          <p>© 2026 Eco-Smart System</p>
          <p>v1.0.0</p>
        </div>
      </div>
    </aside>
  );
};
