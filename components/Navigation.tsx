import React from 'react';
import { Home, BookOpen, GraduationCap, User, BarChart2 } from 'lucide-react';
import { AppMode } from '../types';

interface Props {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
}

const Navigation: React.FC<Props> = ({ currentMode, setMode }) => {
  const navItems = [
    { mode: AppMode.HOME, icon: Home, label: 'হোম' },
    { mode: AppMode.CHAPTERS, icon: BookOpen, label: 'অধ্যায়' },
    { mode: AppMode.PREDICTION, icon: BarChart2, label: 'সাজেশন' },
    { mode: AppMode.MODEL_TEST, icon: GraduationCap, label: 'মডেল টেস্ট' },
    { mode: AppMode.PROFILE, icon: User, label: 'প্রোফাইল' },
  ];

  return (
    <div className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-200 pb-safe pt-2 px-4 shadow-lg z-50">
      <div className="flex justify-between items-center max-w-md mx-auto">
        {navItems.map((item) => (
          <button
            key={item.mode}
            onClick={() => setMode(item.mode)}
            className={`flex flex-col items-center p-2 transition-colors ${
              currentMode === item.mode ? 'text-primary' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <item.icon size={24} strokeWidth={currentMode === item.mode ? 2.5 : 2} />
            <span className="text-xs mt-1 font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Navigation;