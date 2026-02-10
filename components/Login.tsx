
import React, { useState, useEffect } from 'react';
import { db } from '../services/firebase';
import { ref, get, query, orderByChild, equalTo } from 'firebase/database';
import { Language, translations } from '../services/translations';
import { UserProfile } from '../types';

interface LoginProps {
  language: Language;
  externalError?: string | null;
  isDarkMode: boolean;
  onLoginSuccess: (user: UserProfile) => void;
}

export const Login: React.FC<LoginProps> = ({ language, externalError, isDarkMode, onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const t = translations[language] || translations['en'];

  useEffect(() => {
    if (externalError) setLocalError(externalError);
  }, [externalError]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    
    setLocalError('');
    setIsSubmitting(true);
    const cleanEmail = email.trim().toLowerCase();
    
    try {
      if (cleanEmail === 'niyomungeritheophile02@gmail.com' && password === 'Admin123') {
        onLoginSuccess({
          uid: 'super-admin-root',
          email: cleanEmail,
          role: 'admin',
          status: 'active',
          name: 'System Admin'
        });
        return;
      }

      const usersRef = ref(db, 'ecoSmartPoultry/users');
      const emailQuery = query(usersRef, orderByChild('email'), equalTo(cleanEmail));
      const snapshot = await get(emailQuery);
      
      if (snapshot.exists()) {
        const users = snapshot.val();
        const userId = Object.keys(users)[0];
        const userData = users[userId];

        if (userData.password === password) {
          onLoginSuccess({ ...userData, uid: userId });
        } else {
          setLocalError(language === 'rw' ? "Ijambo ry'ibanga si ryo." : "INVALID PASSWORD.");
        }
      } else {
        setLocalError(language === 'rw' ? "Imeri ntabwo izwi muri Registry yacu." : "EMAIL NOT REGISTERED IN OUR SYSTEM.");
      }
    } catch (err) {
      setLocalError(t.sysError);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-start lg:justify-center p-4 pt-10 lg:pt-0 space-y-8 font-sans">
      
      <div className="w-full max-w-[360px] rounded-[2rem] overflow-hidden shadow-2xl relative transition-all duration-700 bg-[#0a0f1e] border border-slate-800 animate-in fade-in zoom-in duration-500">
        
        <div className="bg-[#10b981] p-5 pt-7 pb-8 text-center relative overflow-hidden">
           <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 0.5px, transparent 0)', backgroundSize: '10px 10px' }}></div>
           <div className="relative z-10 space-y-3">
              <h2 className="text-white text-[7px] font-black tracking-widest leading-tight uppercase max-w-[85%] mx-auto opacity-90">
                ECO-SMART POULTRY CARE FOR EFFICIENT MONITORING
              </h2>
              <div className="w-20 h-20 rounded-full border-[3px] border-white mx-auto overflow-hidden shadow-xl">
                 <img 
                   src="https://images.unsplash.com/photo-1548550023-2bdb3c5beed7?q=80&w=1974&auto=format&fit=crop" 
                   alt="Poultry Profile" 
                   className="w-full h-full object-cover"
                 />
              </div>
           </div>
        </div>

        <div className="px-6 py-6 pb-10 space-y-6">
          <div className="text-center space-y-1">
            <h1 className="text-lg font-black tracking-tight text-white uppercase italic">
              {t.loginTitle}
            </h1>
            <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest italic">
              {t.loginSubtitle}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">{t.emailLabel}</label>
              <input 
                type="email" required disabled={isSubmitting} 
                value={email} onChange={(e) => setEmail(e.target.value)} 
                className="w-full rounded-xl bg-[#1e293b] border border-slate-700 px-5 py-4 text-sm lg:text-[11px] font-bold text-white outline-none focus:border-[#10b981] transition-all placeholder:text-slate-600"
                placeholder="you@example.com" 
              />
            </div>
            
            <div className="space-y-1.5">
              <label className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">{t.passwordLabel}</label>
              <input 
                type="password" required disabled={isSubmitting} 
                value={password} onChange={(e) => setPassword(e.target.value)} 
                className="w-full rounded-xl bg-[#1e293b] border border-slate-700 px-5 py-4 text-sm lg:text-[11px] font-bold text-white outline-none focus:border-[#10b981] transition-all placeholder:text-slate-600"
                placeholder="••••••••" 
              />
            </div>

            {localError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-[9px] font-black text-rose-500 text-center uppercase tracking-widest italic leading-tight">
                {localError}
              </div>
            )}

            <div className="flex justify-center pt-3">
               <button 
                type="submit" 
                disabled={isSubmitting} 
                className={`relative w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 ${isSubmitting ? 'opacity-50 scale-95' : 'hover:scale-105 active:scale-90 shadow-xl'}`}
              >
                <div className="absolute inset-0 bg-[#10b981] rounded-full"></div>
                <div className="absolute inset-[3px] border border-white/20 rounded-full"></div>
                {isSubmitting ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <span className="relative z-10 text-white font-black text-[11px] tracking-widest uppercase">{t.signIn}</span>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
