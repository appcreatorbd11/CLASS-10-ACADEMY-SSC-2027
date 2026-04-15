import React, { useState, useEffect } from 'react';
import { User, AppMode, Subject } from './types';
import { getUser, clearData } from './services/mockStore';
import Auth from './pages/Auth';
import Home from './pages/Home';
import Chat from './pages/Chat';
import Exam from './pages/Exam';
import Study from './pages/Study';
import Prediction from './pages/Prediction';
import BanglaMaster from './pages/BanglaMaster';
import Navigation from './components/Navigation';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [mode, setMode] = useState<AppMode>(AppMode.AUTH);
  const [activeSubject, setActiveSubject] = useState<Subject>(Subject.BANGLA_1ST);
  const [isOffline, setIsOffline] = useState(!navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  useEffect(() => {
    // Check for existing session
    const storedUser = getUser();
    if (storedUser) {
      setUser(storedUser);
      setMode(AppMode.HOME);
    } else {
      setMode(AppMode.AUTH);
    }
  }, []);

  const handleLogin = (newUser: User) => {
    setUser(newUser);
    setMode(AppMode.HOME);
  };

  const handleLogout = () => {
    clearData();
    setUser(null);
    setMode(AppMode.AUTH);
  };

  // View Router
  const renderContent = () => {
    if (mode === AppMode.AUTH) {
      return <Auth onLogin={handleLogin} />;
    }

    // Specific Chat Mode (launched from Home)
    if (mode === AppMode.CHAT) {
      return (
        <Chat 
          user={user!} 
          initialSubject={activeSubject} 
          onBack={() => setMode(AppMode.HOME)} 
        />
      );
    }

    if (mode === AppMode.MODEL_TEST) {
      return <Exam />;
    }

    if (mode === AppMode.CHAPTERS) {
      return <Study user={user!} />;
    }

    if (mode === AppMode.PREDICTION) {
      return <Prediction />;
    }

    if (mode === AppMode.BANGLA_MASTER) {
      return <BanglaMaster user={user!} onBack={() => setMode(AppMode.HOME)} />;
    }

    // Default to Home (also for Profile placeholders in this demo)
    if (mode === AppMode.PROFILE) {
        return (
            <div className="p-6 flex flex-col items-center justify-center min-h-[80vh]">
                <div className="w-24 h-24 bg-gray-200 rounded-full mb-4 overflow-hidden">
                    <img src="https://picsum.photos/200" alt="Profile" />
                </div>
                <h2 className="text-xl font-bold">{user?.name}</h2>
                <p className="text-gray-500">Class {user?.classLevel}</p>
                {user?.school && <p className="text-gray-400 text-sm mt-1">{user.school}</p>}
                
                <div className="mt-8 w-full max-w-xs space-y-3">
                    <button className="w-full bg-gray-100 py-3 rounded-xl font-medium text-gray-700">Settings</button>
                    <button className="w-full bg-gray-100 py-3 rounded-xl font-medium text-gray-700">Subscription</button>
                    <button 
                      onClick={handleLogout}
                      className="w-full bg-red-50 text-red-600 py-3 rounded-xl font-bold"
                    >
                        লগ আউট
                    </button>
                </div>
            </div>
        );
    }

    // Default Home
    return <Home user={user!} setMode={setMode} setSubject={setActiveSubject} />;
  };

  return (
    <div className="max-w-md mx-auto bg-white min-h-screen relative shadow-2xl overflow-y-auto">
      {isOffline && (
        <div className="bg-orange-500 text-white text-[10px] py-1 px-4 text-center font-bold sticky top-0 z-[100] animate-pulse">
          আপনি বর্তমানে অফলাইনে আছেন। কিছু ফিচার কাজ নাও করতে পারে।
        </div>
      )}
      {renderContent()}
      
      {/* Show Bottom Nav only when logged in and not in full-screen chat */}
      {user && mode !== AppMode.CHAT && mode !== AppMode.AUTH && (
        <Navigation currentMode={mode} setMode={setMode} />
      )}
    </div>
  );
};

export default App;