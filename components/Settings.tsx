
import React, { useState, useEffect, useMemo } from 'react';
import { db, getSecondaryAuth } from '../services/firebase';
import { ref, onValue, set, remove } from 'firebase/database';
import { createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { UserProfile } from '../types';
import { Language, translations } from '../services/translations';

interface SettingsProps {
  isDarkMode: boolean;
  language: Language;
}

export const Settings: React.FC<SettingsProps> = ({ isDarkMode, language }) => {
  const t = translations[language] || translations['en'];
  const [allUsers, setAllUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: 'farmer' as 'admin' | 'farmer',
    status: 'active' as 'active' | 'inactive',
    phone: '',
    location: '',
    farmSize: '',
    serialNumber: '',
    password: '',
    confirmPassword: '',
  });

  useEffect(() => {
    const usersRef = ref(db, 'ecoSmartPoultry/users');
    const unsub = onValue(usersRef, (snapshot) => {
      if (snapshot.exists()) {
        const data = snapshot.val();
        const usersArray = Object.entries(data).map(([key, val]: [string, any]) => ({
          ...val,
          uid: key,
          email: val.email?.toLowerCase()
        }));
        setAllUsers(usersArray);
      } else {
        setAllUsers([]);
      }
    }, (error) => {
      setErrorMessage(t.sysError + ": " + error.message);
    });
    return () => unsub();
  }, [t.sysError]);

  const stats = useMemo(() => ({
    activeCount: allUsers.filter(u => u.status === 'active').length,
    inactiveCount: allUsers.filter(u => u.status === 'inactive').length,
    total: allUsers.length
  }), [allUsers]);

  const filteredUsers = useMemo(() => {
    return allUsers.filter(u => 
      (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) || 
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [allUsers, searchTerm]);

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = form.email.trim().toLowerCase();

    if (!form.name || !cleanEmail) {
      setErrorMessage(language === 'rw' ? "Izina n'Imeri birakenewe!" : "Name and Email are required!");
      return;
    }

    if (!editingUserId && (!form.password || form.password.length < 6)) {
      setErrorMessage(language === 'rw' ? "Ijambo ry'ibanga rigomba kugira inyuguti nibura 6!" : "Password must be at least 6 characters!");
      return;
    }

    if (form.password && form.password !== form.confirmPassword) {
      setErrorMessage(language === 'rw' ? "Amagambo y'ibanga yombi ntabwo ahuye!" : "Passwords do not match!");
      return;
    }
    
    setIsLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    try {
      let finalUid = editingUserId;

      if (!editingUserId) {
        const secondaryAuth = getSecondaryAuth();
        try {
          const userCredential = await createUserWithEmailAndPassword(secondaryAuth, cleanEmail, form.password);
          finalUid = userCredential.user.uid;
          await signOut(secondaryAuth);
        } catch (authErr: any) {
          if (authErr.code === 'auth/email-already-in-use') {
             setErrorMessage(language === 'rw' ? "Iyi imeri isanzwe ikoreshwa!" : "This email is already in use!");
             setIsLoading(false);
             return;
          }
          throw authErr;
        }
      }

      if (!finalUid) throw new Error("Could not determine User ID.");

      const targetRef = ref(db, `ecoSmartPoultry/users/${finalUid}`);
      
      const payload: any = {
        name: form.name,
        email: cleanEmail,
        role: form.role,
        status: form.status,
        phone: form.phone,
        location: form.location,
        createdAt: editingUserId 
          ? (allUsers.find(u => u.uid === editingUserId)?.createdAt || new Date().toLocaleDateString('en-GB')) 
          : new Date().toLocaleDateString('en-GB'),
        timestamp: Date.now(),
        password: form.password || (allUsers.find(u => u.uid === editingUserId)?.password || '')
      };

      if (form.role === 'farmer') {
        payload.farmSize = form.farmSize || 'N/A';
        payload.serialNumber = form.serialNumber || 'N/A';
      }

      await set(targetRef, payload);
      
      setSuccessMessage(editingUserId ? (language === 'rw' ? "Yavuguruwe neza!" : "Updated successfully!") : (language === 'rw' ? "Konti yafunguwe neza!" : "Account created successfully!"));
      setForm({ name: '', email: '', role: 'farmer', status: 'active', phone: '', location: '', farmSize: '', serialNumber: '', password: '', confirmPassword: '' });
      setEditingUserId(null);
      
      setTimeout(() => setSuccessMessage(null), 4000);
    } catch (err: any) {
      setErrorMessage(t.sysError + ": " + (err.code || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const handleEdit = (user: UserProfile) => {
    setEditingUserId(user.uid);
    setForm({
      name: user.name || '',
      email: user.email || '',
      role: user.role,
      status: user.status || 'active',
      phone: user.phone || '',
      location: user.location || '',
      farmSize: user.farmSize || '',
      serialNumber: user.serialNumber || '',
      password: '', 
      confirmPassword: '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (uid: string) => {
    if (window.confirm(t.confirmPurge)) {
      try {
        await remove(ref(db, `ecoSmartPoultry/users/${uid}`));
        setSuccessMessage(language === 'rw' ? "Yasibwe neza." : "Deleted successfully.");
      } catch (err: any) {
        setErrorMessage(t.sysError + ": " + err.message);
      }
    }
  };

  const cardClasses = isDarkMode ? "bg-slate-900 border-slate-800 shadow-2xl" : "bg-white border-slate-100 shadow-sm";
  const inputClasses = isDarkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-200 text-slate-900";

  return (
    <div className={`space-y-8 animate-in fade-in duration-500 pb-24 font-sans ${isDarkMode ? 'text-slate-100' : 'text-slate-800'}`}>
      
      <div className={`rounded-[2.5rem] p-10 text-white shadow-xl flex flex-col md:flex-row justify-between items-center relative overflow-hidden transition-all duration-700 ${isDarkMode ? 'bg-indigo-950' : 'bg-[#6366f1]'}`}>
        <div className="relative z-10 text-center md:text-left">
          <h1 className="text-3xl font-black tracking-tight uppercase italic">{language === 'rw' ? 'Igenamiterere rya Kontu' : 'Identity & Access Manager'}</h1>
          <p className="text-xs opacity-80 mt-2 font-medium">{language === 'rw' ? 'Genzura abakozi n\'aborozi bose bari muri sisitemu.' : 'Manage all personnel and farmers in the system.'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-8 rounded-[2rem] border transition-all ${cardClasses}`}>
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em] mb-2">{t.totalUsers}</p>
          <h2 className={`text-4xl font-black tracking-tighter ${isDarkMode ? 'text-indigo-400' : 'text-indigo-600'}`}>{stats.total}</h2>
        </div>
        <div className={`p-8 rounded-[2rem] border transition-all ${cardClasses}`}>
          <p className="text-[10px] font-black text-emerald-500 uppercase tracking-[0.3em] mb-2">{t.activeAccounts}</p>
          <h2 className="text-4xl font-black tracking-tighter text-emerald-500">{stats.activeCount}</h2>
        </div>
        <div className={`p-8 rounded-[2rem] border transition-all ${cardClasses}`}>
          <p className="text-[10px] font-black text-rose-500 uppercase tracking-[0.3em] mb-2">{t.deactivatedAccounts}</p>
          <h2 className="text-4xl font-black tracking-tighter text-rose-500">{stats.inactiveCount}</h2>
        </div>
      </div>

      <div className={`p-10 rounded-[2.5rem] border shadow-sm transition-all ${cardClasses}`}>
        <div className="flex items-center space-x-4 mb-8">
           <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-500">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
           </div>
           <h3 className="text-sm font-bold uppercase italic text-indigo-500">
             {editingUserId ? t.updateProfile : t.createAccount}
           </h3>
        </div>
        
        <form onSubmit={handleSaveAccount} className="space-y-10">
          {errorMessage && (
            <div className="p-5 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-2xl text-[10px] font-black uppercase text-center animate-in shake duration-300">
              {errorMessage}
            </div>
          )}
          {successMessage && (
            <div className="p-5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-2xl text-[10px] font-black uppercase text-center animate-in zoom-in duration-300">
              {successMessage}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.fullName}</label>
              <input type="text" className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${inputClasses}`} placeholder="John Doe" value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.emailLabel}</label>
              <input type="email" className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${inputClasses}`} placeholder="email@gmail.com" value={form.email} onChange={e => setForm({...form, email: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.accessRole}</label>
              <select className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${inputClasses}`} value={form.role} onChange={e => setForm({...form, role: e.target.value as any})}>
                <option value="farmer">Farmer</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          <div className={`grid grid-cols-1 md:grid-cols-2 gap-8 border-y border-slate-800/10 py-10 ${editingUserId ? 'opacity-50' : ''}`}>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest ml-1">{t.passwordLabel}</label>
              <input 
                type="password" 
                disabled={!!editingUserId}
                className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${inputClasses}`} 
                placeholder="••••••" 
                value={form.password} 
                onChange={e => setForm({...form, password: e.target.value})} 
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-indigo-500 uppercase tracking-widest ml-1">{language === 'rw' ? 'Emeza Password' : 'Confirm Password'}</label>
              <input 
                type="password" 
                disabled={!!editingUserId}
                className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${inputClasses}`} 
                placeholder="••••••" 
                value={form.confirmPassword} 
                onChange={e => setForm({...form, confirmPassword: e.target.value})} 
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
             <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{t.accountStatus}</label>
              <select className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${form.status === 'active' ? 'border-emerald-500/30' : 'border-rose-500/30'} ${inputClasses}`} value={form.status} onChange={e => setForm({...form, status: e.target.value as any})}>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{language === 'rw' ? 'Telefoni' : 'Phone Number'}</label>
              <input type="text" className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${inputClasses}`} placeholder="+250..." value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">{language === 'rw' ? 'Aho Ukorera' : 'Location'}</label>
              <input type="text" className={`w-full rounded-2xl px-6 py-4 text-sm border outline-none ${inputClasses}`} placeholder="Kigali, Rwanda" value={form.location} onChange={e => setForm({...form, location: e.target.value})} />
            </div>
          </div>

          <div className="flex justify-end space-x-6 pt-4">
             {editingUserId && (
               <button type="button" onClick={() => { setEditingUserId(null); setForm({ name: '', email: '', role: 'farmer', status: 'active', phone: '', location: '', farmSize: '', serialNumber: '', password: '', confirmPassword: '' }); }} className="px-10 py-4 text-[11px] font-black uppercase text-slate-400 hover:text-rose-500 transition-colors">{t.cancel}</button>
             )}
            <button 
              type="submit" 
              disabled={isLoading} 
              className={`px-16 py-5 rounded-2xl text-[11px] font-black uppercase tracking-[0.25em] shadow-xl transition-all active:scale-95 flex items-center space-x-4 ${isDarkMode ? 'bg-emerald-600 hover:bg-emerald-500 text-white' : 'bg-indigo-600 hover:bg-indigo-700 text-white'}`}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
              ) : (
                <span>{editingUserId ? t.updateProfile : t.createAccount}</span>
              )}
            </button>
          </div>
        </form>
      </div>

      <div className={`p-10 rounded-[2.5rem] border shadow-sm transition-all ${cardClasses}`}>
        <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <h3 className="text-xl font-black uppercase italic tracking-tight text-slate-500">{t.authorizedPersonnel}</h3>
          <div className="relative">
             <input type="text" placeholder={language === 'rw' ? 'Shaka...' : 'Search...'} className={`rounded-xl pl-12 pr-6 py-3 text-xs border outline-none w-[300px] ${inputClasses}`} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
             <svg className="w-4 h-4 absolute left-5 top-1/2 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="text-[10px] font-black uppercase text-slate-400 border-b border-slate-800">
                <th className="px-6 py-6 tracking-widest">{t.identityUid}</th>
                <th className="px-6 py-6 tracking-widest">Status</th>
                <th className="px-6 py-6 tracking-widest">{t.accessRole}</th>
                <th className="px-6 py-6 text-right">{t.actions}</th>
              </tr>
            </thead>
            <tbody className="text-xs font-bold">
              {filteredUsers.map((user) => (
                <tr key={user.uid} className={`border-b group transition-colors ${isDarkMode ? 'border-slate-800 hover:bg-slate-800/40' : 'border-slate-50 hover:bg-slate-50'}`}>
                  <td className="px-6 py-8">
                    <div className="flex flex-col">
                      <span className="text-sm font-black">{user.name}</span>
                      <span className="text-[10px] text-slate-500 lowercase">{user.email}</span>
                      <span className="text-[8px] text-indigo-500/60 font-mono mt-1 uppercase tracking-tighter">UID: {user.uid}</span>
                    </div>
                  </td>
                  <td className="px-6 py-8">
                    {user.status === 'active' ? (
                      <span className="flex items-center space-x-2 bg-emerald-500/10 text-emerald-500 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border border-emerald-500/20">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                        <span>Active</span>
                      </span>
                    ) : (
                      <span className="bg-rose-500/10 text-rose-500 px-4 py-2 rounded-full text-[9px] font-black uppercase tracking-widest border border-rose-500/20">
                        Inactive
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-8">
                    <div className="flex flex-col space-y-1">
                      <span className={`uppercase text-[10px] font-black w-fit px-3 py-1 rounded-lg ${user.role === 'admin' ? 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20' : 'bg-amber-500/10 text-amber-500 border border-amber-500/20'}`}>
                        {user.role}
                      </span>
                      <span className="text-[10px] text-slate-500 mt-1 italic">{user.location || 'Global'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-8 text-right">
                    <div className="flex items-center justify-end space-x-8">
                      <button onClick={() => handleEdit(user)} className="text-indigo-500 hover:text-indigo-400 font-black uppercase text-[10px] tracking-widest flex items-center space-x-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                        <span>{t.edit}</span>
                      </button>
                      <button onClick={() => handleDelete(user.uid)} className="text-rose-500 hover:text-rose-400 font-black uppercase text-[10px] tracking-widest flex items-center space-x-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                        <span>{t.purge}</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-20 text-center text-slate-500 font-black uppercase text-[10px] tracking-widest italic">
                    {t.registryEmpty}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
