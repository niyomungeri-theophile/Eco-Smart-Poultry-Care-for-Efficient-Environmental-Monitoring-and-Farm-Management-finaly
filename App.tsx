
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { Home } from './components/Home';
import { Dashboard } from './components/Dashboard';
import { Predictions } from './components/Predictions';
import { Finance } from './components/Finance';
import { About } from './components/About';
import { Settings } from './components/Settings';
import { Contact } from './components/Contact';
import { Messages } from './components/Messages';
import { Login } from './components/Login';
import { Agreement } from './components/Agreement';
import { AITutor } from './components/AITutor';
import { AIChatWidget } from './components/AIChatWidget';
import { SectionType, UserProfile } from './types';
import { db } from './services/firebase';
import { ref, onValue, get, type Unsubscribe } from 'firebase/database';
import { Language, translations } from './services/translations';

interface GlobalState {
  profile: Partial<UserProfile> | null;
  loading: boolean;
  authenticated: boolean;
  authError: string | null;
}

const App: React.FC = () => {
  const [state, setState] = useState<GlobalState>({
    profile: null,
    loading: true,
    authenticated: false,
    authError: null
  });

  const [activeSection, setActiveSection] = useState<SectionType>('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  
  const [language, setLanguage] = useState<Language>(() => {
    return (localStorage.getItem('ecoSmartLanguage') as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('ecoSmartLanguage', language);
  }, [language]);

  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('ecoSmartTheme');
    return saved === null ? true : saved === 'dark';
  });

  const profileUnsubscribeRef = useRef<Unsubscribe | null>(null);

  useEffect(() => {
    localStorage.setItem('ecoSmartTheme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  const toggleTheme = useCallback(() => {
    setIsDarkMode(prev => !prev);
  }, []);

  const cleanupProfileListener = useCallback(() => {
    if (profileUnsubscribeRef.current) {
      profileUnsubscribeRef.current();
      profileUnsubscribeRef.current = null;
    }
  }, []);

  const handleLogout = useCallback(() => {
    cleanupProfileListener();
    localStorage.removeItem('ecoSmartSession');
    setActiveSection('home');
    setIsSidebarOpen(false);
    setState({
      profile: null,
      loading: false,
      authenticated: false,
      authError: null
    });
  }, [cleanupProfileListener]);

  const handleManualLogin = useCallback(async (userProfile: UserProfile) => {
    setState(prev => ({ ...prev, loading: true }));
    
    // Check if account is active (Allow both Admin and Farmer)
    if (userProfile.status === 'inactive') {
      setState({
        profile: null,
        loading: false,
        authenticated: false,
        authError: language === 'rw' ? "Konti yawe yarahagaritswe!" : "Account Deactivated!"
      });
      return;
    }

    localStorage.setItem('ecoSmartSession', userProfile.uid);
    setState({
      profile: userProfile,
      loading: false,
      authenticated: true,
      authError: null
    });
    
    setActiveSection('dashboard');

    cleanupProfileListener();
    profileUnsubscribeRef.current = onValue(ref(db, `ecoSmartPoultry/users/${userProfile.uid}`), (snap) => {
      if (!snap.exists()) {
        handleLogout();
      } else {
        const currentData = snap.val();
        if (currentData.status === 'inactive') {
          handleLogout();
        } else {
          setState(prev => ({ ...prev, profile: { ...prev.profile, ...currentData } }));
        }
      }
    });
  }, [cleanupProfileListener, handleLogout, language]);

  useEffect(() => {
    const checkSession = async () => {
      const sessionId = localStorage.getItem('ecoSmartSession');
      if (!sessionId) {
        setState(prev => ({ ...prev, loading: false }));
        return;
      }

      try {
        const userSnap = await get(ref(db, `ecoSmartPoultry/users/${sessionId}`));
        if (userSnap.exists()) {
          const profile = userSnap.val();
          if (profile.status === 'active') {
            handleManualLogin({ ...profile, uid: sessionId });
          } else {
            handleLogout();
          }
        } else {
          if (sessionId === 'super-admin-root') {
             handleManualLogin({
                uid: 'super-admin-root',
                email: 'niyomungeritheophile02@gmail.com',
                role: 'admin',
                status: 'active',
                name: 'System Admin'
             });
          } else {
            handleLogout();
          }
        }
      } catch (err) {
        console.error("Session sync failed:", err);
        setState(prev => ({ ...prev, loading: false }));
      }
    };

    checkSession();
    return () => cleanupProfileListener();
  }, [handleManualLogin, handleLogout, cleanupProfileListener]);

  const renderSection = () => {
    const isPublic = ['home', 'about', 'contact'].includes(activeSection);
    const isShowingLogin = !isPublic && !state.authenticated;
    
    if (isShowingLogin) {
      return (
        <Login 
          language={language} 
          externalError={state.authError} 
          isDarkMode={isDarkMode} 
          onLoginSuccess={handleManualLogin}
        />
      );
    }

    switch (activeSection) {
      case 'home': return <Home language={language} isDarkMode={isDarkMode} />;
      case 'about': return <About isDarkMode={isDarkMode} />;
      case 'contact': return <Contact isDarkMode={isDarkMode} />;
      case 'dashboard': return <Dashboard language={language} isDarkMode={isDarkMode} />;
      case 'predictions': return <Predictions language={language} isDarkMode={isDarkMode} />;
      case 'finance': return <Finance language={language} isDarkMode={isDarkMode} />;
      case 'agreement': return <Agreement />;
      case 'messages': return <Messages isDarkMode={isDarkMode} language={language} />;
      case 'settings': return <Settings isDarkMode={isDarkMode} />;
      case 'ai-tutor': return <AITutor language={language} isDarkMode={isDarkMode} />;
      default: return <Home language={language} isDarkMode={isDarkMode} />;
    }
  };

  if (state.loading) {
    return (
      <div className="h-screen w-full flex flex-col items-center justify-center bg-slate-950 space-y-4">
        <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Syncing Secure Registry...</p>
      </div>
    );
  }

  const t = translations[language];

  return (
    <div className={`flex h-screen overflow-hidden font-sans transition-colors duration-500 ${isDarkMode ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'}`}>
      <AIChatWidget language={language} isAuthenticated={state.authenticated} isDarkMode={isDarkMode} />
      
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)} />
      )}
      
      <div className={`fixed inset-y-0 left-0 z-50 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:relative lg:translate-x-0 transition-transform duration-500 ease-in-out`}>
        <Sidebar 
          activeSection={activeSection} 
          setActiveSection={(s) => { 
            setActiveSection(s); 
            setIsSidebarOpen(false); 
          }} 
          onLogout={handleLogout} 
          isAuthenticated={state.authenticated} 
          userRole={state.profile?.role as any}
          userName={state.profile?.name}
          isDarkMode={isDarkMode}
          toggleTheme={toggleTheme}
          language={language}
          setLanguage={setLanguage}
        />
      </div>

      <main className={`flex-1 overflow-y-auto custom-scrollbar relative transition-colors duration-500 ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
        <header className={`sticky top-0 z-30 backdrop-blur-md border-b px-6 py-3 flex items-center justify-between shadow-sm transition-colors duration-500 ${isDarkMode ? 'bg-slate-950/80 border-slate-800' : 'bg-white/80 border-slate-100'}`}>
           <div className="flex items-center space-x-3 flex-1">
              <button className="lg:hidden p-1.5" onClick={() => setIsSidebarOpen(true)}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
              </button>
              <div className={`w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981] ${state.authenticated ? 'animate-pulse' : ''}`}></div>
           </div>

           <div className="flex-[8] flex justify-center text-center px-4">
             <h1 className={`text-xs md:text-lg lg:text-2xl font-black tracking-tighter uppercase italic transition-all leading-tight drop-shadow-sm ${isDarkMode ? 'text-emerald-400' : 'text-emerald-500'}`}>
                {t.welcome}
             </h1>
           </div>

           <div className="flex items-center justify-end space-x-4 flex-1">
              <div className="flex items-center space-x-3">
                <span className={`hidden sm:inline-block text-[7px] font-black uppercase tracking-[0.2em] italic ${isDarkMode ? 'text-emerald-500' : 'text-indigo-500'}`}>
                  {language === 'rw' ? 'Kanda uhindure mode' : 'Click to switch mode'}
                </span>
                <button 
                  onClick={toggleTheme} 
                  title={language === 'rw' ? 'Hindura uburyo kugaragara' : 'Switch Appearance'}
                  className={`p-2 rounded-xl border transition-all text-sm shadow-sm hover:scale-105 active:scale-95 ${isDarkMode ? 'bg-slate-900 border-slate-800 text-amber-400' : 'bg-slate-50 border-slate-200 text-indigo-600'}`}
                >
                  {isDarkMode ? '🌞' : '🌙'}
                </button>
              </div>
           </div>
        </header>

        <div className="container mx-auto px-4 py-6">
          {renderSection()}
        </div>
      </main>
    </div>
  );
};

export default App;
