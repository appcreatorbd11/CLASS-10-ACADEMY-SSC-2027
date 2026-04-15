import React, { useState } from 'react';
import { User, StudentClass } from '../types';
import { saveUser } from '../services/mockStore';
import { BookOpen } from 'lucide-react';

interface Props {
  onLogin: (user: User) => void;
}

const Auth: React.FC<Props> = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [classLevel, setClassLevel] = useState<StudentClass>(StudentClass.NINE);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    setLoading(true);
    const newUser: User = {
      id: Date.now().toString(),
      name,
      classLevel,
    };
    
    // Simulate API delay
    setTimeout(() => {
      saveUser(newUser);
      onLogin(newUser);
      setLoading(false);
    }, 800);
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100 p-6">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-md">
        <div className="flex flex-col items-center mb-8">
          <div className="bg-primary/10 p-4 rounded-full mb-4">
            <BookOpen size={48} className="text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-gray-800 text-center">NCTB Study Buddy</h1>
          <p className="text-gray-500 text-sm">Class 9-10 AI Assistant</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">তোমার নাম</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
              placeholder="এখানে নাম লেখো..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">তোমার ক্লাস</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setClassLevel(StudentClass.NINE)}
                className={`py-3 px-4 rounded-lg border font-medium transition-all ${
                  classLevel === StudentClass.NINE
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                নবম শ্রেণি
              </button>
              <button
                type="button"
                onClick={() => setClassLevel(StudentClass.TEN)}
                className={`py-3 px-4 rounded-lg border font-medium transition-all ${
                  classLevel === StudentClass.TEN
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                }`}
              >
                দশম শ্রেণি
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary hover:bg-green-700 text-white font-bold py-3.5 rounded-xl shadow-lg transition-transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? 'শুরু হচ্ছে...' : 'শুরু করুন'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Auth;
