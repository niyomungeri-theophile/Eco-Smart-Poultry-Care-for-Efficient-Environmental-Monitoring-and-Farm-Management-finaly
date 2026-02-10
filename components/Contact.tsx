
import React, { useState } from 'react';
import { db } from '../services/firebase';
import { ref, push, set } from 'firebase/database';

export const Contact: React.FC<{ isDarkMode: boolean }> = ({ isDarkMode }) => {
  const [formData, setFormData] = useState({
    firstName: 'Theophile',
    lastName: 'Niyomwungeri',
    email: '',
    subject: 'Technical Support',
    message: ''
  });
  const [status, setStatus] = useState<'idle' | 'sending' | 'success'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;
    
    setStatus('sending');
    try {
      const messagesRef = ref(db, 'ecoSmartPoultry/messages');
      const newMessageRef = push(messagesRef);
      await set(newMessageRef, {
        ...formData,
        timestamp: Date.now(),
        date: new Date().toLocaleDateString('en-GB'),
        isRead: false
      });
      setStatus('success');
      setFormData({ firstName: '', lastName: '', email: '', subject: 'Technical Support', message: '' });
      setTimeout(() => setStatus('idle'), 3000);
    } catch (err) { 
      console.error(err); 
      setStatus('idle');
    }
  };

  const inputClasses = `w-full rounded-xl p-3.5 text-xs font-bold outline-none border transition-all ${
    isDarkMode 
      ? 'bg-[#1e293b]/40 border-slate-700 text-white focus:border-emerald-500/50' 
      : 'bg-slate-50 border-slate-200 text-slate-900 focus:border-emerald-500/30'
  }`;

  const labelClasses = "text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2 block ml-1";

  return (
    <div className={`max-w-[1100px] mx-auto space-y-8 animate-in fade-in duration-700 pb-20 font-sans ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-white text-slate-900'}`}>
      
      {/* Top Banner Header */}
      <div className={`rounded-[2.5rem] p-12 text-center space-y-4 relative overflow-hidden transition-all ${isDarkMode ? 'bg-[#0f172a] border border-slate-800 shadow-2xl' : 'bg-[#001f3f] text-white'}`}>
        <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight italic">
          CONNECT WITH OUR TEAM
        </h1>
        <p className="max-w-3xl mx-auto text-[11px] font-bold opacity-80 leading-relaxed uppercase tracking-tighter">
          Have a specific request or need technical guidance? Reach out to our system administrators for personalized support regarding your poultry monitoring hardware and software.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Form Section */}
        <div className={`lg:col-span-8 rounded-[2.5rem] p-10 border flex flex-col transition-all ${isDarkMode ? 'bg-[#0a0f1e] border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
          <div className="flex items-center space-x-4 mb-10">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
            </div>
            <h2 className="text-sm font-black uppercase tracking-widest italic">SEND US A MESSAGE</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 flex-1">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className={labelClasses}>FIRST NAME</label>
                <input type="text" placeholder="Theophile" className={inputClasses} value={formData.firstName} onChange={e => setFormData({...formData, firstName: e.target.value})} />
              </div>
              <div className="space-y-1">
                <label className={labelClasses}>LAST NAME</label>
                <input type="text" placeholder="Niyomwungeri" className={inputClasses} value={formData.lastName} onChange={e => setFormData({...formData, lastName: e.target.value})} />
              </div>
            </div>

            <div className="space-y-1">
              <label className={labelClasses}>EMAIL ADDRESS</label>
              <input type="email" placeholder="you@example.com" className={inputClasses} value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
            </div>

            <div className="space-y-1">
              <label className={labelClasses}>SUBJECT</label>
              <select className={inputClasses} value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})}>
                <option>Technical Support</option>
                <option>Billing Inquiry</option>
                <option>Hardware Setup</option>
                <option>Software Feature Request</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className={labelClasses}>YOUR MESSAGE</label>
              <textarea rows={6} placeholder="How can we help you?" className={`${inputClasses} resize-none h-[180px]`} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})}></textarea>
            </div>

            <button type="submit" className="w-full py-5 bg-[#10b981] hover:bg-[#059669] text-white font-black rounded-2xl uppercase tracking-[0.2em] text-[10px] shadow-xl active:scale-95 transition-all flex items-center justify-center space-x-3">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              <span>{status === 'sending' ? 'SENDING...' : status === 'success' ? 'MESSAGE SENT ✓' : 'SEND MESSAGE'}</span>
            </button>
          </form>
        </div>

        {/* Right Column: Info Cards */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Contact Details Card */}
          <div className={`rounded-[2.5rem] p-8 border space-y-10 transition-all ${isDarkMode ? 'bg-[#0a0f1e] border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-widest italic">CONTACT DETAILS</h3>
            </div>

            <div className="space-y-8">
              <div className="flex items-start space-x-4">
                <div className={`p-2.5 rounded-xl border transition-colors ${isDarkMode ? 'bg-slate-800/40 border-slate-700 text-emerald-400' : 'bg-slate-50 border-slate-100 text-emerald-600'}`}>
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                </div>
                <div>
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">EMAIL</p>
                  <p className="text-[11px] font-black text-emerald-500 italic break-all">niyomungeritheophile02@gmail.com</p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className={`p-2.5 rounded-xl border transition-colors ${isDarkMode ? 'bg-slate-800/40 border-slate-700 text-emerald-400' : 'bg-slate-50 border-slate-100 text-emerald-600'}`}>
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5.25a.25.25 0 01.25-.25h3.315a.25.25 0 01.242.187l1.312 5.084a.25.25 0 01-.116.273L5.432 12.2a11.05 11.05 0 005.368 5.368l1.406-2.571a.25.25 0 01.273-.116l5.084 1.312a.25.25 0 01.187.242v3.315a.25.25 0 01-.25.25h-1a19 19 0 01-19-19v-1z" /></svg>
                </div>
                <div>
                  <p className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-1">PHONE</p>
                  <p className="text-[11px] font-black text-white italic">+250 785 133 511</p>
                  <p className="text-[11px] font-black text-white italic">+250 787 853 990</p>
                </div>
              </div>
            </div>
          </div>

          {/* Social Connect Card */}
          <div className={`rounded-[2.5rem] p-8 border space-y-8 transition-all ${isDarkMode ? 'bg-[#0a0f1e] border-slate-800' : 'bg-white border-slate-100 shadow-sm'}`}>
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-500 border border-emerald-500/20">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" /></svg>
              </div>
              <h3 className="text-[10px] font-black uppercase tracking-widest italic w-32">CONNECT WITH US</h3>
            </div>

            <div className="grid grid-cols-3 gap-4 pb-2">
              {/* Facebook */}
              <a href="https://web.facebook.com/profile.php?id=100022543545517" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-[#1877F2] hover:scale-110 transition-transform shadow-lg">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              {/* Twitter (using provided link) */}
              <a href="https://web.facebook.com/profile.php?id=100022543545517" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-full bg-[#E3F2FD] flex items-center justify-center text-[#1DA1F2] hover:scale-110 transition-transform shadow-lg">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.84 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/></svg>
              </a>
              {/* Instagram (using provided YouTube link) */}
              <a href="https://www.youtube.com/results?search_query=eshuli+tv" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-full bg-[#FFF0F5] flex items-center justify-center text-[#E4405F] hover:scale-110 transition-transform shadow-lg">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
              </a>
              {/* WhatsApp */}
              <a href="https://wa.me/250785133511" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-full bg-[#E8F5E9] flex items-center justify-center text-[#25D366] hover:scale-110 transition-transform shadow-lg">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>
              </a>
              {/* LinkedIn */}
              <a href="https://www.linkedin.com/in/niyomungeri-theophile-4120a02b1" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-full bg-[#E8EAF6] flex items-center justify-center text-[#0A66C2] hover:scale-110 transition-transform shadow-lg">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
              {/* YouTube */}
              <a href="https://www.youtube.com/results?search_query=eshuli+tv" target="_blank" rel="noopener noreferrer" className="w-16 h-16 rounded-full bg-[#FFEBEE] flex items-center justify-center text-[#FF0000] hover:scale-110 transition-transform shadow-lg">
                <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
