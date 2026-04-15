import React, { useState, useRef, useEffect } from 'react';
import { User, Subject, AppMode } from '../types';
import { SUBJECTS_LIST, COMMON_QUESTIONS } from '../constants';
import { Search, Sparkles, Zap, Brain, Image as ImageIcon, X, Mic, BookOpen } from 'lucide-react';
import { generateStudyResponse } from '../services/geminiService';
import MarkdownRenderer from '../components/MarkdownRenderer';

interface Props {
  user: User;
  setMode: (mode: AppMode) => void;
  setSubject: (sub: Subject) => void;
}

const Home: React.FC<Props> = ({ user, setMode, setSubject }) => {
  const [quickQuery, setQuickQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [quickAnswer, setQuickAnswer] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  
  // Voice Input State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleVoiceInput = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert("দুঃখিত, আপনার ব্রাউজারে ভয়েস ইনপুট কাজ করবে না।");
      return;
    }

    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = 'bn-BD';
    recognition.interimResults = false;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setQuickQuery(prev => prev ? `${prev} ${transcript}` : transcript);
      setShowSuggestions(true);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.indexOf('image') !== -1) {
        const file = items[i].getAsFile();
        if (file) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setSelectedImage(reader.result as string);
          };
          reader.readAsDataURL(file);
          e.preventDefault(); // Prevent default paste behavior
          return;
        }
      }
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSuggestionClick = (question: string) => {
    setQuickQuery(question);
    setShowSuggestions(false);
    textInputRef.current?.focus();
  };

  const handleQuickAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickQuery.trim() && !selectedImage) return;

    setLoading(true);
    setQuickAnswer(null);
    setShowSuggestions(false);

    let imageData;
    if (selectedImage) {
      // Extract base64 data and mime type
      const mimeType = selectedImage.substring(selectedImage.indexOf(':') + 1, selectedImage.indexOf(';'));
      const data = selectedImage.substring(selectedImage.indexOf(',') + 1);
      imageData = { mimeType, data };
    }

    const answer = await generateStudyResponse(quickQuery, Subject.BANGLA_1ST, user.classLevel, false, imageData);
    setQuickAnswer(answer);
    setLoading(false);
  };

  const handleSubjectClick = (sub: Subject) => {
    setSubject(sub);
    setMode(AppMode.CHAT);
  };

  const filteredSuggestions = quickQuery 
    ? COMMON_QUESTIONS.filter(q => q.toLowerCase().includes(quickQuery.toLowerCase())).slice(0, 5)
    : COMMON_QUESTIONS.slice(0, 5);

  return (
    <div className="p-4 pb-24 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-gray-800">স্বাগতম, {user.name}! 👋</h1>
          <p className="text-sm text-gray-500">আজকে আমরা কি শিখব?</p>
        </div>
        <div className="bg-white p-2 rounded-full shadow-sm">
           <img src="https://picsum.photos/40/40" alt="Avatar" className="w-8 h-8 rounded-full" />
        </div>
      </div>

      {/* Quick Ask Box */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 z-20 relative">
        <div className="flex items-center gap-2 mb-3">
          <Zap size={18} className="text-orange-500" fill="currentColor" />
          <h2 className="font-semibold text-gray-700">দ্রুত উত্তর (Fast AI)</h2>
        </div>
        
        {/* Image Preview */}
        {selectedImage && (
          <div className="mb-3 relative inline-block">
            <img src={selectedImage} alt="Preview" className="h-20 w-20 object-cover rounded-lg border border-gray-200" />
            <button 
              onClick={handleRemoveImage}
              className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm hover:bg-red-600"
            >
              <X size={12} />
            </button>
          </div>
        )}

        <form onSubmit={handleQuickAsk} className="relative">
          <input
            ref={textInputRef}
            type="text"
            value={quickQuery}
            onChange={(e) => {
              setQuickQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onFocus={() => setShowSuggestions(true)}
            onPaste={handlePaste}
            placeholder={isListening ? "শুনছি..." : "প্রশ্ন লেখো বা ছবি তোলো (Paste)..."}
            className={`w-full pl-4 pr-24 py-3 bg-gray-50 rounded-xl border-none focus:ring-2 focus:ring-primary/20 outline-none text-sm transition-all ${isListening ? 'ring-2 ring-red-200 bg-red-50' : ''}`}
          />
          
          <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
             <button
              type="button"
              onClick={handleVoiceInput}
              className={`p-1.5 rounded-lg transition-colors mr-1 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'}`}
              title="ভয়েস ইনপুট"
            >
              <Mic size={18} />
            </button>

            <input 
              type="file" 
              accept="image/*" 
              capture="environment"
              ref={fileInputRef} 
              onChange={handleFileSelect} 
              className="hidden" 
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="p-1.5 text-gray-400 hover:text-primary hover:bg-gray-100 rounded-lg transition-colors"
              title="ছবি যুক্ত করুন"
            >
              <ImageIcon size={20} />
            </button>
            <button 
              type="submit" 
              disabled={loading || (!quickQuery && !selectedImage)}
              className="p-1.5 bg-primary text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              <Search size={18} />
            </button>
          </div>

          {/* Auto Suggestions */}
          {showSuggestions && filteredSuggestions.length > 0 && !isListening && (
            <div ref={suggestionsRef} className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden z-50 max-h-60 overflow-y-auto">
              {!quickQuery && (
                <div className="px-4 py-2 bg-gray-50 text-xs font-bold text-gray-500 uppercase tracking-wider sticky top-0 border-b border-gray-50">
                  জনপ্রিয় প্রশ্ন
                </div>
              )}
              {filteredSuggestions.map((q, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleSuggestionClick(q)}
                  className="px-4 py-3 hover:bg-gray-50 cursor-pointer text-sm text-gray-700 border-b border-gray-50 last:border-none flex items-center gap-2 transition-colors"
                >
                  <Search size={14} className="text-gray-400 flex-shrink-0" />
                  <span className="truncate">{q}</span>
                </div>
              ))}
            </div>
          )}
        </form>
        
        {loading && (
           <div className="mt-4 p-3 bg-gray-50 rounded-lg animate-pulse text-sm text-gray-500 flex items-center gap-2">
             <Sparkles size={16} className="text-primary animate-spin" /> 
             {selectedImage ? "ছবি বিশ্লেষণ করছি..." : "উত্তর খুঁজছি..."}
           </div>
        )}

        {quickAnswer && (
          <div className="mt-4 relative max-h-96 overflow-y-auto custom-scrollbar p-4 bg-green-50 rounded-xl border border-green-100">
             <button 
              onClick={() => setQuickAnswer(null)}
              className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
             >
               <X size={16} />
             </button>
            <MarkdownRenderer content={quickAnswer} />
          </div>
        )}
      </div>

      {/* Subjects Grid */}
      <div>
        <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
          <Brain size={20} className="text-purple-600" /> বিষয়সমূহ
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {SUBJECTS_LIST.map((sub) => (
            <button
              key={sub.id}
              onClick={() => handleSubjectClick(sub.id)}
              className={`${sub.color} p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-transform active:scale-95 shadow-sm hover:shadow-md h-28`}
            >
              <span className="font-bold text-lg text-center">{sub.id}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Feature Banner */}
      <div 
        onClick={() => setMode(AppMode.BANGLA_MASTER)}
        className="bg-gradient-to-br from-emerald-500 to-green-600 rounded-2xl p-5 text-white shadow-lg flex justify-between items-center cursor-pointer group active:scale-[0.98] transition-all"
      >
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <div className="bg-white/20 p-1.5 rounded-lg">
              <Brain size={18} />
            </div>
            <h3 className="font-bold text-lg">বাংলা মাস্টার (১ম ও ২য়)</h3>
          </div>
          <p className="text-green-50 text-xs mt-1 mb-3 leading-relaxed">১০০% নির্ভুল MCQ এবং SSC স্ট্যান্ডার্ড সৃজনশীল উত্তরের জন্য এখানে ক্লিক করো।</p>
          <div className="inline-flex items-center gap-1 bg-white text-green-700 px-3 py-1.5 rounded-full text-[10px] font-bold shadow-sm group-hover:bg-green-50 transition-colors">
            <Sparkles size={12} />
            <span>মাস্টার মোড চালু করুন</span>
          </div>
        </div>
        <div className="relative">
          <BookOpen size={56} className="text-white/20" />
          <Sparkles size={24} className="absolute -top-2 -right-2 text-yellow-300 animate-pulse" />
        </div>
      </div>

      {/* Feature Banner */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl p-5 text-white shadow-lg flex justify-between items-center">
        <div>
          <h3 className="font-bold text-lg">পরীক্ষার প্রস্তুতি?</h3>
          <p className="text-indigo-100 text-xs mt-1 mb-3">নিজে নিজে পরীক্ষা দাও এবং যাচাই করো</p>
          <button 
            onClick={() => setMode(AppMode.MODEL_TEST)}
            className="bg-white text-indigo-600 px-4 py-2 rounded-lg text-xs font-bold shadow-sm"
          >
            শুরু করুন
          </button>
        </div>
        <Sparkles size={48} className="text-white/30" />
      </div>
    </div>
  );
};

export default Home;