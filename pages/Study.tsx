import React, { useState } from 'react';
import { User, Subject } from '../types';
import { SUBJECTS_LIST, getChapters } from '../constants';
import { ArrowLeft, BookOpen, FileText, HelpCircle, Lightbulb, Sparkles, ChevronRight, Clock } from 'lucide-react';
import { generateStudyResponse } from '../services/geminiService';
import { saveStudyCache, getCachedStudyContent } from '../services/mockStore';
import MarkdownRenderer from '../components/MarkdownRenderer';

interface Props {
  user: User;
}

const Study: React.FC<Props> = ({ user }) => {
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedChapter, setSelectedChapter] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [aiContent, setAiContent] = useState<string | null>(null);
  const [contentType, setContentType] = useState<'summary' | 'qa' | 'practice' | null>(null);
  const [isFromCache, setIsFromCache] = useState(false);

  // Reset helpers
  const goBackToSubjects = () => {
    setSelectedSubject(null);
    setSelectedChapter(null);
    setAiContent(null);
  };

  const goBackToChapters = () => {
    setSelectedChapter(null);
    setAiContent(null);
  };

  const goBackToOptions = () => {
    setAiContent(null);
    setContentType(null);
  };

  const handleChapterAction = async (type: 'summary' | 'qa' | 'practice') => {
    if (!selectedSubject || !selectedChapter) return;

    setContentType(type);
    
    // Check cache first
    const cached = getCachedStudyContent(selectedSubject, selectedChapter, type);
    if (cached) {
      setAiContent(cached);
      setIsFromCache(true);
      return;
    }

    if (!navigator.onLine) {
      setAiContent("দুঃখিত, আপনি অফলাইনে আছেন এবং এই তথ্যটি আগে লোড করা হয়নি। অনুগ্রহ করে ইন্টারনেট সংযোগ চালু করুন।");
      setIsFromCache(false);
      return;
    }

    setLoading(true);
    setIsFromCache(false);
    
    let prompt = '';
    if (type === 'summary') {
      prompt = `Provide a concise study summary (সারসংক্ষেপ) for ${selectedSubject} chapter: "${selectedChapter}". Highlight key concepts and formulas.`;
    } else if (type === 'qa') {
      prompt = `List 5 important common questions (গুরুত্বপূর্ণ প্রশ্ন) with short answers for ${selectedSubject} chapter: "${selectedChapter}".`;
    } else if (type === 'practice') {
      prompt = `Create 3 creative practice questions (সৃজনশীল প্রশ্ন) for ${selectedSubject} chapter: "${selectedChapter}" to test my understanding. Do not give the answers immediately.`;
    }

    try {
      const response = await generateStudyResponse(prompt, selectedSubject, user.classLevel, true);
      setAiContent(response);
      saveStudyCache(selectedSubject, selectedChapter, type, response);
    } catch (error) {
      setAiContent("দুঃখিত, তথ্য লোড করতে সমস্যা হয়েছে।");
    } finally {
      setLoading(false);
    }
  };

  // 1. Subject Selection View
  if (!selectedSubject) {
    return (
      <div className="p-4 pb-24 space-y-6">
        <div className="flex items-center gap-3 mb-4">
          <BookOpen className="text-primary" size={28} />
          <h1 className="text-2xl font-bold text-gray-800">অধ্যায় ভিত্তিক পড়া</h1>
        </div>
        <p className="text-gray-500 text-sm">যেকোনো একটি বিষয় নির্বাচন করো এবং অধ্যায় অনুযায়ী পড়া শুরু করো।</p>
        
        <div className="grid grid-cols-2 gap-3">
          {SUBJECTS_LIST.map((sub) => (
            <button
              key={sub.id}
              onClick={() => setSelectedSubject(sub.id)}
              className={`${sub.color} p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-transform active:scale-95 shadow-sm hover:shadow-md h-24`}
            >
              <span className="font-bold text-lg text-center leading-tight">{sub.id}</span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 2. Chapter Selection View
  if (!selectedChapter) {
    const chapters = getChapters(selectedSubject);
    
    return (
      <div className="flex flex-col h-screen bg-gray-50 pb-24">
        <div className="bg-white p-4 shadow-sm sticky top-0 z-10 flex items-center gap-2">
          <button onClick={goBackToSubjects} className="p-2 hover:bg-gray-100 rounded-full">
            <ArrowLeft size={20} className="text-gray-600" />
          </button>
          <h2 className="text-lg font-bold text-gray-800">{selectedSubject}</h2>
        </div>
        
        <div className="p-4 space-y-3 overflow-y-auto">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">অধ্যায়সমূহ ({chapters.length})</p>
          {chapters.map((chapter, idx) => (
            <button
              key={idx}
              onClick={() => setSelectedChapter(chapter)}
              className="w-full bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center justify-between group active:scale-[0.99] transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-xs font-bold text-gray-500 group-hover:bg-primary group-hover:text-white transition-colors">
                  {idx + 1}
                </div>
                <span className="text-gray-700 font-medium text-left text-sm">{chapter}</span>
              </div>
              <ChevronRight size={18} className="text-gray-300 group-hover:text-primary" />
            </button>
          ))}
        </div>
      </div>
    );
  }

  // 3. Chapter Action & AI Content View
  return (
    <div className="flex flex-col h-screen bg-white pb-24">
      <div className="bg-white p-4 border-b border-gray-100 sticky top-0 z-10 flex items-center gap-2">
        <button onClick={aiContent ? goBackToOptions : goBackToChapters} className="p-2 hover:bg-gray-100 rounded-full">
          <ArrowLeft size={20} className="text-gray-600" />
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-bold text-gray-500 truncate">{selectedSubject}</h2>
          <h1 className="text-base font-bold text-gray-800 truncate">{selectedChapter}</h1>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {!aiContent && !loading && (
          <div className="space-y-6 mt-4">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-100 text-center">
              <Sparkles className="mx-auto text-primary mb-3" size={32} />
              <h3 className="font-bold text-gray-800 mb-1">AI স্টাডি মেট</h3>
              <p className="text-sm text-gray-600">এই অধ্যায়ের জন্য তুমি কি চাও?</p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <button
                onClick={() => handleChapterAction('summary')}
                className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:border-primary hover:shadow-md transition-all group"
              >
                <div className="bg-orange-100 p-3 rounded-full text-orange-600 group-hover:scale-110 transition-transform">
                  <FileText size={24} />
                </div>
                <div className="text-left">
                  <h4 className="font-bold text-gray-800">সারসংক্ষেপ (Summary)</h4>
                  <p className="text-xs text-gray-500">অধ্যায়ের মূল বিষয়বস্তু একনজরে</p>
                </div>
              </button>

              <button
                onClick={() => handleChapterAction('qa')}
                className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:border-primary hover:shadow-md transition-all group"
              >
                <div className="bg-blue-100 p-3 rounded-full text-blue-600 group-hover:scale-110 transition-transform">
                  <Lightbulb size={24} />
                </div>
                <div className="text-left">
                  <h4 className="font-bold text-gray-800">কমন প্রশ্ন ও উত্তর</h4>
                  <p className="text-xs text-gray-500">পরীক্ষায় আসার মতো গুরুত্বপূর্ণ প্রশ্ন</p>
                </div>
              </button>

              <button
                onClick={() => handleChapterAction('practice')}
                className="flex items-center gap-4 p-5 bg-white border border-gray-200 rounded-xl shadow-sm hover:border-primary hover:shadow-md transition-all group"
              >
                <div className="bg-purple-100 p-3 rounded-full text-purple-600 group-hover:scale-110 transition-transform">
                  <HelpCircle size={24} />
                </div>
                <div className="text-left">
                  <h4 className="font-bold text-gray-800">অনুশীলন (Practice)</h4>
                  <p className="text-xs text-gray-500">সৃজনশীল বা গাণিতিক সমস্যা চর্চা করো</p>
                </div>
              </button>
            </div>
          </div>
        )}

        {loading && (
          <div className="flex flex-col items-center justify-center h-full space-y-4">
             <div className="relative">
               <div className="w-16 h-16 border-4 border-gray-200 border-t-primary rounded-full animate-spin"></div>
               <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" size={24} />
             </div>
             <p className="text-gray-500 font-medium animate-pulse">
               {contentType === 'summary' && "সারসংক্ষেপ তৈরি করছি..."}
               {contentType === 'qa' && "গুরুত্বপূর্ণ প্রশ্ন খুঁজছি..."}
               {contentType === 'practice' && "অনুশীলন প্রশ্ন তৈরি করছি..."}
             </p>
          </div>
        )}

        {aiContent && (
          <div className="animate-fade-in">
             <div className="mb-4 flex items-center justify-between">
                <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide 
                  ${contentType === 'summary' ? 'bg-orange-100 text-orange-700' : 
                    contentType === 'qa' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                  {contentType === 'summary' ? 'Summary' : contentType === 'qa' ? 'Common Q&A' : 'Practice'}
                </span>
                {isFromCache && (
                  <div className="flex items-center gap-1 text-gray-400 text-[10px]">
                    <Clock size={12} />
                    <span>অফলাইন কপি</span>
                  </div>
                )}
             </div>
             <div className="bg-white rounded-xl">
               <MarkdownRenderer content={aiContent} />
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Study;
