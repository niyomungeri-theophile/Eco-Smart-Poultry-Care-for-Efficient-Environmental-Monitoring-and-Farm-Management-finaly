
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Language, translations } from '../services/translations';

interface ChatMessage {
  role: 'user' | 'tutor';
  text: string;
}

export const AITutor: React.FC<{ language: Language; isDarkMode: boolean }> = ({ language, isDarkMode }) => {
  const [chat, setChat] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const t = translations[language];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chat]);

  const handleConsult = async () => {
    if (!input.trim() || isThinking) return;
    
    const userMsg = input.trim();
    setChat(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsThinking(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `System: You are a specific poultry tutor.
      MANDATORY: Answer in exactly 1 short sentence (max 15 words). Be direct. 
      Focus only on poultry health/tech. No greetings.
      Question: ${userMsg}
      Language: ${language}`;

      const result = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });

      setChat(prev => [...prev, { role: 'tutor', text: result.text || "Direct answer unavailable." }]);
    } catch (err: any) {
      setChat(prev => [...prev, { role: 'tutor', text: "Error. Try again." }]);
    } finally {
      setIsThinking(false);
    }
  };

  const themeClasses = {
    card: isDarkMode ? 'bg-slate-900 border-slate-800 shadow-2xl' : 'bg-white border-slate-100 shadow-sm',
    header: isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100',
    chatArea: isDarkMode ? 'bg-[#05090f]' : 'bg-slate-50/20',
    userBubble: isDarkMode ? 'bg-emerald-600 text-white shadow-[0_0_15px_rgba(16,185,129,0.2)]' : 'bg-emerald-600 text-white',
    aiBubble: isDarkMode ? 'bg-slate-800 text-slate-100 border-slate-700' : 'bg-white text-slate-700 border-slate-200',
    input: isDarkMode ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-300'
  };

  return (
    <div className={`max-w-4xl mx-auto animate-in fade-in duration-700 font-sans pb-20 transition-colors ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      <div className={`border-b py-6 px-8 flex items-center justify-between rounded-t-[2.5rem] shadow-sm transition-colors ${themeClasses.header}`}>
        <div className="flex items-center space-x-4">
          <div className={`w-12 h-12 border rounded-2xl flex items-center justify-center transition-colors ${isDarkMode ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 shadow-[0_0_10px_#10b981]' : 'bg-emerald-50 border-emerald-100 text-emerald-600'}`}>
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
            </svg>
          </div>
          <div>
            <h1 className={`text-2xl font-black tracking-tight leading-none uppercase italic ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{t.quickTutor}</h1>
            <p className="text-[10px] font-black text-emerald-500 uppercase tracking-widest mt-1">{t.shortAndSpecific}</p>
          </div>
        </div>
      </div>

      <div className={`rounded-b-[2.5rem] border-x border-b flex flex-col h-[600px] overflow-hidden shadow-sm transition-colors ${themeClasses.card}`}>
        <div className={`flex-1 overflow-y-auto p-8 space-y-6 custom-scrollbar transition-colors ${themeClasses.chatArea}`}>
          {chat.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-20 opacity-60">
              <p className="text-xs font-black text-slate-500 uppercase tracking-widest italic">{language === 'rw' ? 'Baza ikibazo mu ncamake' : 'Ask a brief question'}</p>
            </div>
          ) : (
            chat.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2`}>
                <div className={`max-w-[85%] p-6 rounded-[2rem] shadow-sm transition-colors ${
                  msg.role === 'user' 
                   ? `${themeClasses.userBubble} rounded-tr-none` 
                   : `${themeClasses.aiBubble} rounded-tl-none border`
                }`}>
                  <p className="text-sm leading-relaxed font-medium">{msg.text}</p>
                </div>
              </div>
            ))
          )}
          <div ref={chatEndRef} />
        </div>

        <div className={`p-8 border-t transition-colors ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
           <div className="relative group">
              <input 
                 type="text" 
                 value={input}
                 onChange={e => setInput(e.target.value)}
                 onKeyDown={e => e.key === 'Enter' && handleConsult()}
                 placeholder={t.tutorPlaceholder}
                 className={`w-full rounded-3xl px-8 py-5 text-sm font-bold outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all ${themeClasses.input}`}
              />
              <button 
                 onClick={handleConsult}
                 disabled={isThinking || !input.trim()}
                 className={`absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-all disabled:opacity-30 active:scale-95 ${isDarkMode ? 'bg-emerald-600 text-white shadow-emerald-900/40 hover:bg-emerald-500' : 'bg-emerald-600 text-white shadow-emerald-100 hover:bg-emerald-700'}`}
              >
                 {isThinking ? (
                   <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                 ) : (
                   <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 10l7-7m0 0l7 7m-7-7v18" /></svg>
                 )}
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
