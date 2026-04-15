import React, { useState } from 'react';
import { Subject, Question } from '../types';
import { SUBJECTS_LIST } from '../constants';
import { generateQuiz } from '../services/geminiService';
import { Timer, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import MarkdownRenderer from '../components/MarkdownRenderer';

const Exam: React.FC = () => {
  const [step, setStep] = useState<'setup' | 'loading' | 'taking' | 'result'>('setup');
  const [selectedSubject, setSelectedSubject] = useState<Subject>(Subject.BANGLA_1ST);
  const [chapter, setChapter] = useState('');
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [score, setScore] = useState(0);

  const startExam = async () => {
    if (!chapter) return;
    setStep('loading');
    try {
      const jsonStr = await generateQuiz(selectedSubject, chapter, 5);
      // Clean up markdown block if present
      const cleanJson = jsonStr.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleanJson);
      setQuestions(parsed);
      setStep('taking');
    } catch (e) {
      alert("Error generating quiz. Please try again.");
      setStep('setup');
    }
  };

  const submitExam = () => {
    let newScore = 0;
    questions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswer) {
        newScore++;
      }
    });
    setScore(newScore);
    setStep('result');
  };

  if (step === 'setup') {
    return (
      <div className="p-4 space-y-6 pb-24">
        <h1 className="text-2xl font-bold text-gray-800">পরীক্ষা প্রস্তুতি</h1>
        
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">বিষয় নির্বাচন করো</label>
            <select 
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as Subject)}
              className="w-full p-3 bg-white rounded-xl border border-gray-300"
            >
              {SUBJECTS_LIST.map(s => (
                <option key={s.id} value={s.id}>{s.id}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">অধ্যায় / টপিক</label>
            <input 
              type="text"
              value={chapter}
              onChange={(e) => setChapter(e.target.value)}
              placeholder="উদাহরণ: গতি, বীজগণিত..."
              className="w-full p-3 bg-white rounded-xl border border-gray-300"
            />
          </div>

          <button
            onClick={startExam}
            disabled={!chapter}
            className="w-full bg-primary text-white font-bold py-4 rounded-xl shadow-md hover:bg-green-700 transition disabled:opacity-50"
          >
            প্রশ্ন তৈরি করুন (AI)
          </button>
        </div>
      </div>
    );
  }

  if (step === 'loading') {
    return (
      <div className="flex flex-col items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-gray-600">Gemini প্রশ্নপত্র তৈরি করছে...</p>
      </div>
    );
  }

  if (step === 'taking') {
    return (
      <div className="p-4 pb-24">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-lg font-bold">{selectedSubject}: {chapter}</h2>
          <div className="flex items-center gap-1 text-orange-600 bg-orange-100 px-2 py-1 rounded">
             <Timer size={16} />
             <span className="text-sm font-mono">Exam Mode</span>
          </div>
        </div>

        <div className="space-y-6">
          {questions.map((q, idx) => (
            <div key={q.id} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
              <p className="font-medium text-gray-800 mb-3"><span className="text-primary font-bold">{idx + 1}.</span> {q.question}</p>
              <div className="space-y-2">
                {q.options?.map((opt) => (
                  <label key={opt} className={`flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                    userAnswers[q.id] === opt ? 'bg-green-50 border-green-500' : 'hover:bg-gray-50 border-gray-200'
                  }`}>
                    <input 
                      type="radio" 
                      name={`q-${q.id}`} 
                      value={opt}
                      checked={userAnswers[q.id] === opt}
                      onChange={() => setUserAnswers(prev => ({...prev, [q.id]: opt}))}
                      className="text-primary focus:ring-primary"
                    />
                    <span className="ml-3 text-sm text-gray-700">{opt}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={submitExam}
          className="w-full mt-8 bg-secondary text-white font-bold py-4 rounded-xl shadow-lg hover:bg-red-600 transition"
        >
          জমা দিন
        </button>
      </div>
    );
  }

  return (
    <div className="p-4 pb-24">
      <div className="bg-white rounded-2xl shadow-lg p-6 text-center mb-6">
        <h2 className="text-2xl font-bold text-gray-800 mb-2">ফলাফল</h2>
        <div className="text-5xl font-black text-primary mb-2">{score} <span className="text-xl text-gray-400">/ {questions.length}</span></div>
        <p className="text-gray-500">খুব ভালো চেষ্টা করেছ!</p>
        <button onClick={() => setStep('setup')} className="mt-4 text-primary font-medium hover:underline">আবার পরীক্ষা দিন</button>
      </div>

      <div className="space-y-4">
        <h3 className="font-bold text-gray-700">ব্যাখ্যা ও সমাধান:</h3>
        {questions.map((q, idx) => {
          const isCorrect = userAnswers[q.id] === q.correctAnswer;
          return (
            <div key={q.id} className={`p-4 rounded-xl border ${isCorrect ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex items-start gap-3 mb-2">
                {isCorrect ? <CheckCircle className="text-green-600 shrink-0" /> : <XCircle className="text-red-600 shrink-0" />}
                <div>
                  <p className="font-medium text-gray-800 text-sm">{q.question}</p>
                  <p className="text-xs mt-1 text-gray-500">তোমার উত্তর: {userAnswers[q.id] || "দেওয়া হয়নি"}</p>
                  {!isCorrect && <p className="text-xs font-bold text-green-700 mt-1">সঠিক উত্তর: {q.correctAnswer}</p>}
                </div>
              </div>
              <div className="mt-3 pl-9 text-sm text-gray-600 border-t border-gray-200 pt-2">
                 <div className="flex items-center gap-1 mb-1 text-gray-400 text-xs uppercase font-bold tracking-wider">
                   <AlertCircle size={12} /> ব্যাখ্যা
                 </div>
                 <MarkdownRenderer content={q.explanation} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Exam;
