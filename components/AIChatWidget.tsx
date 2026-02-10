
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Language, translations } from '../services/translations';

interface Message {
  role: 'user' | 'ai';
  text: string;
}

export const AIChatWidget: React.FC<{ language: Language; isAuthenticated: boolean; isDarkMode: boolean }> = ({ language, isAuthenticated, isDarkMode }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [showTooltip, setShowTooltip] = useState(true);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'ai', text: language === 'rw' ? "Muraho! Mbafasha iki ku bworozi?" : "Hello! How can I help with your poultry?" }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const t = translations[language];
  const adMessages = t.adMessages || [];
  
  const [adIndex, setAdIndex] = useState(0);
  const [displayText, setDisplayText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(60);

  useEffect(() => {
    setAdIndex(0);
    setDisplayText('');
    setIsDeleting(false);
  }, [language]);

  useEffect(() => {
    // Tooltip logic
    if (isOpen || isAuthenticated || adMessages.length === 0 || !showTooltip) return;

    const handleTyping = () => {
      const currentFullText = adMessages[adIndex];
      
      if (!isDeleting) {
        setDisplayText(currentFullText.substring(0, displayText.length + 1));
        setTypingSpeed(50);
        
        if (displayText === currentFullText) {
          setTypingSpeed(5000);
          setIsDeleting(true);
        }
      } else {
        setDisplayText(currentFullText.substring(0, displayText.length - 1));
        setTypingSpeed(25);
        
        if (displayText === '') {
          setIsDeleting(false);
          setAdIndex((prev) => (prev + 1) % adMessages.length);
          setTypingSpeed(800);
        }
      }
    };

    const timer = setTimeout(handleTyping, typingSpeed);
    return () => clearTimeout(timer);
  }, [displayText, isDeleting, adIndex, isOpen, isAuthenticated, typingSpeed, adMessages, showTooltip]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim() || isTyping) return;

    const userText = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userText }]);
    setInput('');
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: userText,
        config: {
          systemInstruction: `You are the Tungchicks AI Expert. STRICT RULE: Be extremely concise. Answer in 1-2 short sentences. Language: ${language}.`,
        }
      });

      setMessages(prev => [...prev, { role: 'ai', text: response.text || "..." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'ai', text: "Connectivity error." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const themeClasses = {
    card: isDarkMode ? 'bg-slate-900 border-slate-800 shadow-2xl' : 'bg-white border-slate-100 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.25)]',
    header: isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-[#f8fafc] border-slate-50',
    area: isDarkMode ? 'bg-black' : 'bg-slate-50/30',
    userBubble: 'bg-emerald-600 text-white',
    aiBubble: isDarkMode ? 'bg-slate-800 text-slate-100 border-slate-700' : 'bg-white text-slate-700 border-slate-100',
    input: isDarkMode ? 'bg-slate-800 border-slate-700 text-white placeholder:text-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900 placeholder:text-slate-400'
  };

  return (
    <div className="fixed bottom-6 right-6 z-[9999] font-sans">
      {/* TOOLTIP AD BUBBLE */}
      {!isOpen && !isAuthenticated && adMessages.length > 0 && showTooltip && (
        <div className="absolute bottom-4 right-20 animate-in fade-in slide-in-from-right-4 duration-500">
          <div className={`p-8 rounded-[2.5rem] relative flex flex-col w-[380px] max-w-[85vw] transition-all shadow-2xl ${isDarkMode ? 'bg-[#0a0f1e] border border-slate-800' : 'bg-white border border-slate-100'}`}>
            
            {/* RED X BUTTON */}
            <button 
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
              }}
              className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-[#ff4b5c] text-white flex items-center justify-center shadow-xl hover:scale-110 active:scale-90 transition-all z-10 border-4 border-[#0a0f1e]"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="flex items-start space-x-4 mb-4">
              <div className={`w-3 h-3 rounded-full animate-pulse mt-2 flex-shrink-0 ${isDarkMode ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-emerald-500 shadow-[0_0_12px_#10b981]'}`}></div>
              <div className="flex-1">
                <p className={`text-[14px] font-bold tracking-tight italic leading-relaxed min-h-[80px] ${isDarkMode ? 'text-emerald-400' : 'text-emerald-600'}`}>
                  {displayText}
                  <span className={`w-[2.5px] h-[16px] inline-block ml-1 animate-pulse align-middle ${isDarkMode ? 'bg-emerald-400' : 'bg-emerald-500'}`}></span>
                </p>
              </div>
            </div>

            <div className={`pt-4 border-t flex items-center justify-between ${isDarkMode ? 'border-slate-800/50' : 'border-slate-50'}`}>
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-[0.4em]">ECO-SMART AI</span>
              <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${isDarkMode ? 'bg-emerald-500/10 text-emerald-500' : 'bg-emerald-50 text-emerald-600'}`}>
                {adIndex + 1} / {adMessages.length}
              </div>
            </div>

            <div className={`absolute right-[-10px] bottom-6 w-6 h-6 border-r border-t rotate-45 rounded-sm pointer-events-none ${isDarkMode ? 'bg-[#0a0f1e] border-slate-800' : 'bg-white border-slate-100'}`}></div>
          </div>
        </div>
      )}

      {/* RESTORE TOOLTIP BUTTON - COMBINED INTO ONE SINGLE CYCLE (URUZIGA) */}
      {!showTooltip && !isOpen && !isAuthenticated && (
        <div className="absolute bottom-4 right-20 animate-in zoom-in fade-in duration-500">
          <button 
            onClick={() => setShowTooltip(true)}
            className="w-28 h-28 rounded-full bg-emerald-500 flex flex-col items-center justify-center text-white shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:scale-110 active:scale-95 transition-all border-4 border-[#020617] group p-4"
          >
            {/* Checkmark icon at the top half */}
            <svg className="w-10 h-10 mb-1 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
            </svg>
            
            {/* Text at the bottom half of the same circle */}
            <span className="text-[7px] font-black uppercase tracking-[0.1em] text-center leading-tight opacity-90 group-hover:opacity-100">
              {language === 'rw' ? 'GARURA UBUTUMWA' : 'SHOW SYSTEM INFO'}
            </span>
          </button>
        </div>
      )}

      {/* CHAT WINDOW */}
      {isOpen && (
        <div className={`absolute bottom-20 right-0 w-[420px] max-w-[90vw] h-[650px] rounded-[3rem] border flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300 transition-colors ${themeClasses.card}`}>
          <div className={`p-8 border-b flex items-center justify-between ${themeClasses.header}`}>
            <div className="flex items-center space-x-4">
              <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shadow-xl ${isDarkMode ? 'bg-emerald-600 shadow-emerald-900/40' : 'bg-[#22c55e] shadow-emerald-500/20'}`}>
                <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M13 10V3L4 14H11V21L20 10H13z" /></svg>
              </div>
              <div>
                <h3 className={`text-base font-black uppercase tracking-tight ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Eco-Smart Expert</h3>
                <p className="text-[9px] font-black text-emerald-500 uppercase tracking-widest mt-1.5">Direct AI Support</p>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className={`w-10 h-10 flex items-center justify-center rounded-xl ${isDarkMode ? 'bg-slate-800 text-slate-500 hover:text-white' : 'bg-slate-100 text-slate-400 hover:text-slate-900'}`}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>

          <div className={`flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar ${themeClasses.area}`}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] px-6 py-4 rounded-[1.8rem] text-[13px] leading-relaxed font-medium shadow-sm ${
                  m.role === 'user' ? `${themeClasses.userBubble} rounded-tr-none` : `${themeClasses.aiBubble} rounded-tl-none border`
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className={`border px-6 py-3 rounded-2xl flex space-x-1.5 ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-100'}`}>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.2s]"></div>
                  <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className={`p-8 border-t ${isDarkMode ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-50'}`}>
            <div className="relative flex items-center space-x-3">
              <input 
                type="text" 
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                placeholder={language === 'rw' ? 'Andika hano...' : "Ask me something..."}
                className={`flex-1 rounded-2xl px-6 py-4.5 text-sm font-bold outline-none ${themeClasses.input}`}
              />
              <button 
                onClick={handleSend}
                disabled={!input.trim() || isTyping}
                className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-all active:scale-90 disabled:opacity-30 ${isDarkMode ? 'bg-emerald-600 text-white shadow-emerald-900/40 hover:bg-emerald-500' : 'bg-[#22c55e] text-white shadow-emerald-500/20 hover:bg-[#16a34a]'}`}
              >
                <svg className="w-6 h-6 transform rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
              </button>
            </div>
          </div>
        </div>
      )}

      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 active:scale-90 ${
          isOpen ? 'bg-rose-500 text-white rotate-90' : 'bg-[#22c55e] text-white hover:scale-110 shadow-emerald-500/40'
        }`}
      >
        {isOpen ? (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" /></svg>
        ) : (
          <svg className="w-9 h-9" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        )}
      </button>
    </div>
  );
};
