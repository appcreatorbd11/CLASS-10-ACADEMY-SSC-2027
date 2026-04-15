import React, { useState, useRef, useEffect } from 'react';
import { Subject, TopicStat } from '../types';
import { SUBJECTS_LIST, MOCK_LOCATIONS, MOCK_TOPIC_STATS } from '../constants';
import { generatePredictionAnalysis } from '../services/geminiService';
import MarkdownRenderer from '../components/MarkdownRenderer';
import { BrainCircuit, Search, BarChart3, TrendingUp, AlertTriangle, FileText, Activity, ShieldCheck, X, Info, Mic, MicOff } from 'lucide-react';

const ScoreRow = ({ label, value, max, weight, color }: { label: string, value: number, max: number, weight: string, color: string }) => (
  <div>
      <div className="flex justify-between text-xs mb-1">
          <span className="font-medium text-gray-600">{label} <span className="text-gray-400">({weight})</span></span>
          <span className="font-bold text-gray-800">{value.toFixed(1)}/{max}</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
          <div className={`h-full ${color}`} style={{ width: `${Math.min(100, (value / max) * 100)}%` }}></div>
      </div>
  </div>
);

const BreakdownChart = ({ topic }: { topic: TopicStat }) => {
  const maxScore = 5;
  
  // V3 Scoring Breakdown
  // Freq3y (45%) + Freq5y (20%) + Teacher (20%) + District (10%) + NCTB (5%)
  const cFreq3 = (topic.freq3Years || 0) * 0.45;
  const cFreq5 = (topic.freq5Years || 0) * 0.20;
  const cTeacher = (topic.teacherBias * 5) * 0.20;
  const cDistrict = (topic.districtScore * 5) * 0.10;
  const cNctb = (topic.nctbWeight * 5) * 0.05;

  const wFreq3 = (cFreq3 / maxScore) * 100;
  const wFreq5 = (cFreq5 / maxScore) * 100;
  const wTeacher = (cTeacher / maxScore) * 100;
  const wDistrict = (cDistrict / maxScore) * 100;
  // NCTB is small, might be visually merged or kept small

  return (
    <div className="mb-6 px-1">
        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-3 text-center">V3.0 Score Analysis</h4>
        
        {/* Chart Container */}
        <div className="h-10 w-full bg-gray-100 rounded-xl overflow-hidden flex relative shadow-inner">
             <div style={{ width: `${wFreq3}%` }} className="bg-blue-500 h-full hover:bg-blue-600 transition-colors" title="3Y Freq"></div>
             <div style={{ width: `${wFreq5}%` }} className="bg-cyan-500 h-full hover:bg-cyan-600 transition-colors" title="5Y Freq"></div>
             <div style={{ width: `${wTeacher}%` }} className="bg-orange-500 h-full hover:bg-orange-600 transition-colors" title="Teacher Bias"></div>
             <div style={{ width: `${wDistrict}%` }} className="bg-purple-500 h-full hover:bg-purple-600 transition-colors" title="District"></div>
             <div className="bg-green-500 h-full flex-1 hover:bg-green-600 transition-colors" title="NCTB"></div>
        </div>

        {/* Legend */}
        <div className="grid grid-cols-2 gap-2 mt-3">
            <div className="flex justify-between items-center text-[10px] bg-gray-50 p-1 rounded border">
                <span className="font-bold text-blue-600">3Y Freq</span>
                <span>+{cFreq3.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] bg-gray-50 p-1 rounded border">
                <span className="font-bold text-cyan-600">5Y Freq</span>
                <span>+{cFreq5.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center text-[10px] bg-gray-50 p-1 rounded border">
                <span className="font-bold text-orange-600">Teacher</span>
                <span>+{cTeacher.toFixed(2)}</span>
            </div>
             <div className="flex justify-between items-center text-[10px] bg-gray-50 p-1 rounded border">
                <span className="font-bold text-purple-600">District</span>
                <span>+{cDistrict.toFixed(2)}</span>
            </div>
        </div>
    </div>
  )
}

const PredictionCard = ({ 
  topic, 
  badgeColor, 
  badgeText, 
  borderColor, 
  scoreColor, 
  onSelect, 
  onTrade 
}: any) => {
    // Local state for price simulation
    const [currentPrice, setCurrentPrice] = useState((topic.finalScore || 0) * 100);
    const [priceChange, setPriceChange] = useState(0); // 0 = same, 1 = up, -1 = down

    useEffect(() => {
        // Simulate live ticker updates
        const interval = setInterval(() => {
            const change = (Math.random() - 0.5) * 5; // Fluctuates by +/- 2.5
            setCurrentPrice(prev => {
                const newPrice = Math.max(0, prev + change);
                setPriceChange(change > 0 ? 1 : -1);
                // Reset indicator after short delay
                setTimeout(() => setPriceChange(0), 1000);
                return newPrice;
            });
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div 
            onClick={() => onSelect(topic)}
            className={`bg-white border-l-4 ${borderColor} p-4 rounded-r-xl shadow-sm flex justify-between items-center group hover:shadow-md transition-all cursor-pointer hover:bg-gray-50/30 mb-3`}
        >
            <div className="flex-1">
                <h4 className="font-bold text-gray-800 group-hover:text-primary transition-colors text-sm sm:text-base">{topic.name}</h4>
                <div className="flex items-center gap-2 mt-1.5 mb-2">
                  <span className={`text-[10px] ${badgeColor} px-2 py-0.5 rounded font-bold`}>{badgeText}</span>
                  {topic.nctbWeight > 0.8 && (
                    <span className="text-[10px] bg-green-100 text-green-700 px-2 py-0.5 rounded font-bold flex items-center gap-1">
                      <ShieldCheck size={10} /> NCTB
                    </span>
                  )}
                </div>
                
                <div className="flex gap-2 mt-3">
                   <button
                     onClick={(e) => { e.stopPropagation(); onTrade('BUY', topic); }}
                     className="flex-1 max-w-[80px] bg-green-600 text-white text-[10px] font-bold py-1.5 rounded shadow-sm hover:bg-green-700 active:scale-95 transition-all text-center"
                   >
                     BUY
                   </button>
                   <button
                     onClick={(e) => { e.stopPropagation(); onTrade('SELL', topic); }}
                     className="flex-1 max-w-[80px] bg-red-500 text-white text-[10px] font-bold py-1.5 rounded shadow-sm hover:bg-red-600 active:scale-95 transition-all text-center"
                   >
                     SELL
                   </button>
                </div>
            </div>
            <div className="bg-gray-50 p-2 rounded-lg shadow-inner min-w-[70px] text-center ml-2 self-start mt-1 relative overflow-hidden transition-colors duration-300"
                 style={{ backgroundColor: priceChange === 1 ? '#dcfce7' : priceChange === -1 ? '#fee2e2' : '#f9fafb' }}
            >
                <span className="text-[10px] font-bold text-gray-400 block">PRICE</span>
                <span className={`text-xl font-black ${scoreColor} block leading-none mt-1 transition-all`}>
                    {currentPrice.toFixed(0)}
                </span>
                {/* Ticker Indicator */}
                {priceChange !== 0 && (
                     <div className={`absolute top-1 right-1 text-[8px] font-bold ${priceChange === 1 ? 'text-green-600' : 'text-red-600'}`}>
                        {priceChange === 1 ? '▲' : '▼'}
                     </div>
                )}
            </div>
        </div>
    );
};

const Prediction: React.FC = () => {
  const [district, setDistrict] = useState(MOCK_LOCATIONS.districts[0]);
  const [upazila, setUpazila] = useState(MOCK_LOCATIONS.upazilas[MOCK_LOCATIONS.districts[0]][0]);
  const [school, setSchool] = useState(MOCK_LOCATIONS.schools[0]);
  const [subject, setSubject] = useState<Subject>(Subject.PHYSICS);
  const [userQuery, setUserQuery] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState<TopicStat | null>(null);
  const [result, setResult] = useState<{
    high: TopicStat[], 
    med: TopicStat[], 
    low: TopicStat[], 
    analysis: string,
    diagramTendency: number
  } | null>(null);
  
  // Voice Input State
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);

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
      setUserQuery(prev => prev ? `${prev} ${transcript}` : transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handleTrade = (action: 'BUY' | 'SELL', topic: TopicStat) => {
    const price = (topic.finalScore || 0) * 100;
    alert(`Trading Simulation:\n\nAction: ${action}\nTopic: ${topic.name}\n"Price": ${price.toFixed(0)} Credits\n\n(This is a simulation. No real money involved.)`);
  };

  // V3 Scoring Algorithm
  const runAnalysis = async () => {
    setAnalyzing(true);
    setResult(null);
    setSelectedTopic(null);

    const baseStats = MOCK_TOPIC_STATS[subject] || MOCK_TOPIC_STATS[Subject.PHYSICS];
    
    // Formula: Score = 0.45*3y + 0.20*5y + 0.20*Teacher + 0.10*District + 0.05*NCTB
    const processedStats = baseStats.map(stat => {
        // Fallbacks for mock data that might miss new fields
        const freq3 = stat.freq3Years || 0;
        const freq5 = stat.freq5Years || Math.max(0, freq3 - 1); // Mock inference
        const teacher = stat.teacherBias || 0.5;
        const district = stat.districtScore || 0.5;
        const nctb = stat.nctbWeight || 0.8;

        const score = (0.45 * freq3) + (0.20 * freq5) + (0.20 * teacher * 5) + (0.10 * district * 5) + (0.05 * nctb * 5); 
        
        return { 
          ...stat, 
          finalScore: score, 
          freq3Years: freq3, 
          freq5Years: freq5, 
          districtScore: district,
          nctbWeight: nctb,
          teacherBias: teacher
        };
    });

    processedStats.sort((a, b) => (b.finalScore || 0) - (a.finalScore || 0));
    
    // Adjusted thresholds for V3 Formula
    const high = processedStats.filter(s => (s.finalScore || 0) > 3.8);
    const med = processedStats.filter(s => (s.finalScore || 0) > 2.5 && (s.finalScore || 0) <= 3.8);
    const low = processedStats.filter(s => (s.finalScore || 0) <= 2.5);

    const aiText = await generatePredictionAnalysis(subject, district, school, high, userQuery);

    setResult({
        high,
        med,
        low,
        analysis: aiText,
        diagramTendency: Math.floor(Math.random() * 40) + 60 
    });
    setAnalyzing(false);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 pb-24">
      {/* 1. Header */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 text-white p-4 shadow-md sticky top-0 z-20">
        <div className="flex justify-between items-center mb-1">
           <div className="flex items-center gap-2">
             <div className="bg-white/20 p-2 rounded-lg backdrop-blur-sm">
                <BrainCircuit size={20} className="text-white" />
             </div>
             <div>
               <h1 className="font-bold text-lg leading-none">NCTB Analyzer v3.0</h1>
               <span className="text-[10px] text-blue-200 uppercase tracking-widest font-semibold">Vai-Pro Safe Mode</span>
             </div>
           </div>
           <div className="flex items-center gap-2 bg-black/20 px-3 py-1 rounded-full">
             <div className={`w-2 h-2 rounded-full ${analyzing ? 'bg-yellow-400 animate-pulse' : 'bg-green-400'}`}></div>
             <span className="text-xs font-mono font-bold">{analyzing ? 'ANALYZING...' : 'READY'}</span>
           </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        
        {/* 2. Selection Area */}
        <div className="bg-white rounded-2xl shadow-sm p-5 border border-gray-100 relative overflow-hidden">
           <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -mr-8 -mt-8 z-0"></div>
           
           <h2 className="text-gray-800 font-bold mb-4 flex items-center gap-2 relative z-10">
             <Search size={18} className="text-blue-600" />
             এলাকা ও বিষয় নির্বাচন
           </h2>
           
           <div className="space-y-3 relative z-10">
             <div className="grid grid-cols-2 gap-3">
               <div>
                  <label className="text-xs font-semibold text-gray-500 ml-1">জেলা</label>
                  <select 
                    value={district} 
                    onChange={e => {
                        setDistrict(e.target.value);
                        setUpazila(MOCK_LOCATIONS.upazilas[e.target.value][0]);
                    }}
                    className="w-full p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                  >
                    {MOCK_LOCATIONS.districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
               </div>
               <div>
                  <label className="text-xs font-semibold text-gray-500 ml-1">উপজেলা</label>
                  <select 
                    value={upazila}
                    onChange={e => setUpazila(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                  >
                    {MOCK_LOCATIONS.upazilas[district].map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
               </div>
             </div>

             <div>
                <label className="text-xs font-semibold text-gray-500 ml-1">স্কুল</label>
                <select 
                    value={school}
                    onChange={e => setSchool(e.target.value)}
                    className="w-full p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                >
                    {MOCK_LOCATIONS.schools.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
             </div>

             <div>
                <label className="text-xs font-semibold text-gray-500 ml-1">বিষয়</label>
                <select 
                    value={subject}
                    onChange={e => setSubject(e.target.value as Subject)}
                    className="w-full p-2.5 bg-gray-50 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                >
                    {SUBJECTS_LIST.map(s => <option key={s.id} value={s.id}>{s.id}</option>)}
                </select>
             </div>

             <div>
                <label className="text-xs font-semibold text-gray-500 ml-1">অতিরিক্ত নোট / প্রশ্ন (ঐচ্ছিক)</label>
                <div className="relative">
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="যেমন: জ্যামিতি অংশ বেশি বিশ্লেষণ করুন..."
                    className="w-full pl-3 pr-10 py-2.5 bg-gray-50 rounded-lg border border-gray-200 text-sm focus:border-blue-500 outline-none focus:ring-2 focus:ring-blue-100 transition-all placeholder:text-gray-400"
                  />
                  <button
                    onClick={handleVoiceInput}
                    className={`absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full transition-colors ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400 hover:text-blue-600 hover:bg-gray-100'}`}
                    title="ভয়েস ইনপুট"
                  >
                    {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                  </button>
                </div>
             </div>

             <button 
               onClick={runAnalysis}
               disabled={analyzing}
               className="w-full mt-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-200 active:scale-[0.98] transition-all disabled:opacity-70 flex items-center justify-center gap-2"
             >
                {analyzing ? (
                  <>
                    <Activity className="animate-spin" size={20} />
                    ডাটাবেজ স্ক্যান হচ্ছে...
                  </>
                ) : (
                  <>
                    <BarChart3 size={20} />
                    প্যাটার্ন অ্যানালাইসিস করুন
                  </>
                )}
             </button>
           </div>
        </div>

        {/* 3. Results Section */}
        {result && (
          <div className="space-y-6 animate-fade-in">
             
             {/* AI Chat Bubble */}
             <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0 border border-blue-200">
                    <BrainCircuit size={20} className="text-blue-600" />
                </div>
                <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-blue-100 shadow-sm flex-1">
                    <div className="flex items-center gap-2 mb-2 border-b border-gray-100 pb-2">
                      <h3 className="text-blue-800 font-bold text-sm">Exam Pattern Analysis</h3>
                      <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-bold">NCTB AI v3.0</span>
                    </div>
                    <div className="text-sm text-gray-700 leading-relaxed prediction-markdown">
                        <MarkdownRenderer content={result.analysis} />
                    </div>
                </div>
             </div>

             {/* Diagram Likelihood Bar */}
             <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100">
                <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-bold text-gray-700 flex items-center gap-2">
                        <FileText size={16} /> চিত্র/ডায়াগ্রাম থাকার সম্ভাবনা
                    </span>
                    <span className="text-sm font-bold text-blue-600">{result.diagramTendency}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                    <div 
                        className="bg-blue-600 h-2.5 rounded-full transition-all duration-1000 relative" 
                        style={{ width: `${result.diagramTendency}%` }}
                    >
                      <div className="absolute right-0 -top-1 w-4 h-4 bg-white border-2 border-blue-600 rounded-full shadow-sm"></div>
                    </div>
                </div>
             </div>

             {/* Result Cards */}
             <div>
                <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
                    <TrendingUp size={20} className="text-primary" /> সাজেস্টেড টপিকস
                </h3>
                <p className="text-xs text-gray-500 mb-3 ml-7">বিস্তারিত দেখতে টপিকে ক্লিক করো</p>
                
                <div className="space-y-3">
                    {/* High Prob */}
                    {result.high.map((topic, idx) => (
                        <PredictionCard
                            key={idx}
                            topic={topic}
                            badgeColor="bg-red-100 text-red-700"
                            badgeText="🔥 High Probability"
                            borderColor="border-red-500"
                            scoreColor="text-red-500"
                            onSelect={setSelectedTopic}
                            onTrade={handleTrade}
                        />
                    ))}

                    {/* Medium Prob */}
                    {result.med.map((topic, idx) => (
                        <PredictionCard
                            key={idx}
                            topic={topic}
                            badgeColor="bg-orange-100 text-orange-700"
                            badgeText="⭐ Medium Probability"
                            borderColor="border-orange-400"
                            scoreColor="text-orange-500"
                            onSelect={setSelectedTopic}
                            onTrade={handleTrade}
                        />
                    ))}

                    {/* Low Prob */}
                    {result.low.map((topic, idx) => (
                         <PredictionCard
                            key={idx}
                            topic={topic}
                            badgeColor="bg-gray-200 text-gray-600"
                            badgeText="⚪ Low Probability"
                            borderColor="border-gray-400"
                            scoreColor="text-gray-400"
                            onSelect={setSelectedTopic}
                            onTrade={handleTrade}
                        />
                    ))}

                    {result.high.length === 0 && result.med.length === 0 && (
                        <div className="text-center p-8 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-300">
                            <AlertTriangle className="mx-auto mb-2" />
                            কোনো শক্তিশালী প্যাটার্ন পাওয়া যায়নি।
                        </div>
                    )}
                </div>
             </div>
          </div>
        )}
      </div>

      {/* Topic Details Modal */}
      {selectedTopic && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={() => setSelectedTopic(null)}>
            <div className="bg-white rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl animate-fade-in-up" onClick={e => e.stopPropagation()}>
                 {/* Header */}
                 <div className="bg-primary p-4 text-white flex justify-between items-start">
                    <div>
                        <h3 className="font-bold text-lg leading-tight">{selectedTopic.name}</h3>
                        <p className="text-green-100 text-sm mt-1 flex items-center gap-1"><FileText size={14}/> {selectedTopic.chapter}</p>
                    </div>
                    <button onClick={() => setSelectedTopic(null)} className="bg-white/20 p-1 rounded-full hover:bg-white/30 transition">
                        <X size={18} />
                    </button>
                 </div>
                 
                 {/* Content */}
                 <div className="p-5 space-y-5">
                    <div className="text-center bg-gray-50 rounded-xl p-3 border border-gray-100">
                        <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Prediction Score</p>
                        <div className="text-4xl font-black text-primary mt-1">
                            {selectedTopic.finalScore?.toFixed(2)}<span className="text-lg text-gray-300 font-medium">/5</span>
                        </div>
                    </div>

                    <BreakdownChart topic={selectedTopic} />

                    <div className="space-y-4">
                        <ScoreRow 
                            label="Frequency (3 Years)" 
                            value={selectedTopic.freq3Years || 0} 
                            max={5} 
                            weight="45%" 
                            color="bg-blue-500" 
                        />
                        <ScoreRow 
                            label="Frequency (5 Years)" 
                            value={selectedTopic.freq5Years || 0} 
                            max={5} 
                            weight="20%" 
                            color="bg-cyan-500" 
                        />
                        <ScoreRow 
                            label="Teacher Priority" 
                            value={selectedTopic.teacherBias * 5} 
                            max={5} 
                            weight="20%" 
                            color="bg-orange-500" 
                        />
                        <ScoreRow 
                            label="District Trend" 
                            value={selectedTopic.districtScore * 5} 
                            max={5} 
                            weight="10%" 
                            color="bg-purple-500" 
                        />
                         <ScoreRow 
                            label="NCTB Weight" 
                            value={selectedTopic.nctbWeight * 5} 
                            max={5} 
                            weight="5%" 
                            color="bg-green-500" 
                        />
                    </div>
                    
                    <div className="bg-blue-50 p-3 rounded-lg text-xs text-blue-800 border border-blue-100">
                        <div className="flex items-center gap-1 font-bold text-blue-900 mb-1">
                            <Info size={12} />
                            <span>V3.0 Logic</span>
                        </div>
                        This prediction is based on a weighted analysis of past exam papers, local teacher trends, and public data patterns.
                    </div>
                 </div>
            </div>
        </div>
      )}
    </div>
  );
};

export default Prediction;