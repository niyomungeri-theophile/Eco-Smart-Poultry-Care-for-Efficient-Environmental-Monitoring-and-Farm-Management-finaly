
import React, { useState, useEffect } from 'react';
import { ref, onValue, remove, update } from 'firebase/database';
import { db } from '../services/firebase';
// Fix: Import VisitorMessage from types and Language from services/translations
import { VisitorMessage } from '../types';
import { Language, translations } from '../services/translations';

export const Messages: React.FC<{ isDarkMode: boolean; language: Language }> = ({ isDarkMode, language }) => {
  const t = translations[language];
  const [messages, setMessages] = useState<VisitorMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const messagesRef = ref(db, 'ecoSmartPoultry/messages');
    const unsubscribe = onValue(messagesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const list = Object.entries(data).map(([id, val]: [string, any]) => ({ id, ...val }));
        setMessages(list.sort((a, b) => b.timestamp - a.timestamp));
      } else {
        setMessages([]);
      }
      setLoading(false);
      setError(null);
    }, (err: any) => {
      console.error("Messages read failed:", err);
      setError(err.code === 'PERMISSION_DENIED' ? "Access Denied: You do not have permission to view inquiries." : err.message);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleDelete = async (id: string) => {
    if (window.confirm('Permanent removal?')) {
      await remove(ref(db, `ecoSmartPoultry/messages/${id}`));
    }
  };

  const handleToggleRead = async (msg: VisitorMessage) => {
    await update(ref(db, `ecoSmartPoultry/messages/${msg.id}`), { isRead: !msg.isRead });
  };

  const unreadCount = messages.filter(m => !m.isRead).length;

  if (loading) {
    return (
      <div className={`h-[60vh] flex flex-col items-center justify-center space-y-4 transition-colors ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className={`text-[10px] font-black uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Loading Inquiries...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center space-y-4 p-8 text-center">
        <div className="w-16 h-16 bg-rose-500/10 text-rose-500 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
        </div>
        <h2 className="text-xl font-black uppercase tracking-tight text-rose-500">Access Restricted</h2>
        <p className={`text-sm font-medium max-w-md ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>{error}</p>
      </div>
    );
  }

  return (
    <div className={`space-y-8 animate-in fade-in duration-700 max-w-[1400px] mx-auto pb-24 font-sans transition-colors ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      {/* Header Banner */}
      <div className={`p-10 rounded-[3rem] shadow-2xl border relative overflow-hidden flex flex-col md:flex-row justify-between items-center transition-all ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-[#0f172a] border-slate-100'}`}>
        <div className="text-center md:text-left space-y-2 relative z-10">
          <h1 className="text-3xl font-black text-white tracking-tighter uppercase italic">{t.inquiryRegistry}</h1>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.4em]">{t.visitorCommHub}</p>
        </div>
        <div className="mt-6 md:mt-0 flex items-center space-x-6 relative z-10 text-white">
          <div className="text-right">
            <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest mb-1">{t.total}</p>
            <p className="text-3xl font-black">{messages.length}</p>
          </div>
          {unreadCount > 0 && (
            <div className="bg-rose-600 px-6 py-3 rounded-2xl shadow-xl animate-pulse">
              <p className="text-lg font-black">{unreadCount}</p>
            </div>
          )}
        </div>
      </div>

      {messages.length === 0 ? (
        <div className={`p-20 text-center rounded-[3rem] border border-dashed transition-colors ${isDarkMode ? 'border-slate-800 text-slate-600' : 'border-slate-200 text-slate-400'}`}>
           <p className="text-xs font-black uppercase tracking-widest italic">{t.noEntries}</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {messages.map((msg) => (
            <div key={msg.id} className={`p-8 rounded-[2.5rem] border transition-all duration-500 relative group flex flex-col min-h-[400px] ${msg.isRead ? (isDarkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-slate-50 border-slate-100') : (isDarkMode ? 'bg-slate-800 border-emerald-500/30' : 'bg-white border-sky-500/30 shadow-lg')}`}>
              <div className="flex items-center space-x-4 mb-8">
                <div className={`w-14 h-14 rounded-[1.5rem] flex items-center justify-center font-black text-xl border ${msg.isRead ? 'bg-slate-700/50 text-slate-500' : 'bg-emerald-600 text-white'}`}>{msg.firstName.charAt(0)}</div>
                <div>
                  <h4 className={`text-base font-black truncate transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{msg.firstName} {msg.lastName}</h4>
                  <p className="text-[9px] font-bold text-slate-500 uppercase">{msg.date}</p>
                </div>
              </div>
              <div className={`p-6 rounded-3xl border flex-1 transition-colors ${isDarkMode ? 'bg-black/40 border-slate-700 text-slate-300' : 'bg-slate-50 border-slate-100 text-slate-600'}`}>
                <p className={`text-[10px] font-black uppercase tracking-widest mb-2 ${msg.isRead ? 'text-slate-500' : 'text-emerald-500'}`}>{msg.subject}</p>
                <p className="text-xs italic leading-relaxed">"{msg.message}"</p>
              </div>
              <div className="mt-6 flex justify-between items-center">
                 <button onClick={() => handleToggleRead(msg)} className={`text-[9px] font-black uppercase ${msg.isRead ? 'text-slate-500' : 'text-emerald-500'}`}>{msg.isRead ? (language === 'rw' ? 'Komeza utayisoma' : 'Mark Unread') : (language === 'rw' ? 'Soma' : 'Mark Read')}</button>
                 <button onClick={() => handleDelete(msg.id!)} className="text-[9px] font-black uppercase text-rose-500">{language === 'rw' ? 'Siba' : 'Purge'}</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
