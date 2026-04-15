import React, { useState, useRef, useEffect } from 'react';
import { User, Subject, Message } from '../types';
import { ArrowLeft, Send, BookOpen, Brain, CheckCircle2, AlertCircle, Sparkles, Image as ImageIcon, X } from 'lucide-react';
import { chatWithAiStream } from '../services/geminiService';
import MarkdownRenderer from '../components/MarkdownRenderer';

interface Props {
  user: User;
  onBack: () => void;
}

const BanglaMaster: React.FC<Props> = ({ user, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if ((!input.trim() && selectedImages.length === 0) || isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
      images: selectedImages.length > 0 ? [...selectedImages] : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    const currentImages = [...selectedImages];
    setInput('');
    setSelectedImages([]);
    setIsTyping(true);

    const botMsgId = (Date.now() + 1).toString();
    const botMsg: Message = {
      id: botMsgId,
      role: 'model',
      text: '',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMsg]);

    await performAiAction(currentInput, botMsgId, messages, currentImages);
  };

  const performAiAction = async (query: string, botMsgId: string, currentMessages: Message[], images?: string[]) => {
    try {
      const history = currentMessages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      let imagesData;
      if (images && images.length > 0) {
        imagesData = images.map(img => {
          const mimeType = img.substring(img.indexOf(':') + 1, img.indexOf(';'));
          const data = img.substring(img.indexOf(',') + 1);
          return { mimeType, data };
        });
      }

      // Special instruction for Bangla Master
      const masterInstruction = `
        [BANGLA MASTER MODE ACTIVE]
        - You are now in Bangla Master Mode, specializing in both Bangla 1st and 2nd Paper.
        - For MCQ: Provide 100% accurate answers based ONLY on NCTB Class 9-10 textbooks. Explain the logic/context from the book.
        - For Creative Questions (সৃজনশীল): Write answers following the official SSC exam standard to ensure full marks. 
          - Ka (Knowledge): Direct and precise.
          - Kha (Comprehension): Clear explanation with context.
          - Ga (Application): Relating stimulus (Uddipok) with the textbook content.
          - Gha (Higher Order): Deep analysis and synthesis.
        - Use formal yet encouraging Bangla.
      `;

      const stream = chatWithAiStream(history, masterInstruction + "\n\nUser Query: " + query, Subject.BANGLA_1ST, imagesData);
      
      let fullText = '';
      for await (const chunk of stream) {
        fullText += chunk;
        setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: fullText } : m));
      }
    } catch (error) {
      console.error("Chat Error:", error);
      setMessages(prev => prev.map(m => m.id === botMsgId ? { ...m, text: "দুঃখিত, একটি ত্রুটি হয়েছে। আবার চেষ্টা করুন।" } : m));
    } finally {
      setIsTyping(false);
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
            setSelectedImages(prev => {
              if (prev.length >= 20) return prev;
              return [...prev, reader.result as string];
            });
          };
          reader.readAsDataURL(file);
          e.preventDefault();
        }
      }
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const remainingSlots = 20 - selectedImages.length;
      const filesToProcess = Array.from(files).slice(0, remainingSlots);
      
      filesToProcess.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setSelectedImages(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleQuickAction = async (query: string) => {
    if (isTyping) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: query,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    const botMsgId = (Date.now() + 1).toString();
    const botMsg: Message = {
      id: botMsgId,
      role: 'model',
      text: '',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, botMsg]);
    await performAiAction(query, botMsgId, [...messages, userMsg]);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-primary p-4 text-white flex items-center gap-3 shadow-md sticky top-0 z-20">
        <button onClick={onBack} className="p-1 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div className="flex items-center gap-2">
          <div className="bg-white/20 p-2 rounded-lg">
            <Brain size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight">বাংলা মাস্টার (১ম ও ২য় পত্র)</h1>
            <p className="text-[10px] text-green-100 uppercase tracking-widest font-bold">SSC Standard • 100% Accuracy</p>
          </div>
        </div>
      </div>

      {/* Info Banner */}
      <div className="bg-emerald-50 border-b border-emerald-100 p-3 flex items-start gap-3">
        <Sparkles className="text-primary shrink-0 mt-0.5" size={16} />
        <p className="text-[11px] text-emerald-800 leading-relaxed">
          এখানে MCQ-এর ১০০% নির্ভুল উত্তর এবং সৃজনশীলের জন্য আদর্শ (SSC Standard) উত্তর পাওয়া যাবে। সকল তথ্য সরাসরি NCTB পাঠ্যবই থেকে নেওয়া।
        </p>
      </div>

      {/* Chat Area */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide pb-32">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-6 opacity-80 py-10">
            <div className="w-20 h-20 bg-white rounded-3xl shadow-sm flex items-center justify-center text-primary">
              <BookOpen size={40} />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-gray-800">স্বাগতম, বাংলা মাস্টার সেকশনে!</h2>
              <p className="text-sm text-gray-500 max-w-[250px] mx-auto">
                যেকোনো MCQ বা সৃজনশীল প্রশ্ন এখানে লিখো। আমি তোমাকে পাঠ্যবই অনুযায়ী সেরা উত্তরটি দেব।
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-2 w-full max-w-xs">
              <button 
                onClick={() => handleQuickAction("MCQ: 'বই পড়া' প্রবন্ধের লেখক কে?")}
                className="text-xs bg-white border border-gray-200 p-3 rounded-xl text-left hover:border-primary transition-colors flex items-center gap-2"
              >
                <CheckCircle2 size={14} className="text-primary" />
                <span>MCQ প্র্যাকটিস করো</span>
              </button>
              <button 
                onClick={() => handleQuickAction("সৃজনশীল: 'শুভা' গল্পের মূলভাব বুঝিয়ে বলো।")}
                className="text-xs bg-white border border-gray-200 p-3 rounded-xl text-left hover:border-primary transition-colors flex items-center gap-2"
              >
                <AlertCircle size={14} className="text-orange-500" />
                <span>সৃজনশীল উত্তর জানো</span>
              </button>
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-2xl shadow-sm ${
              msg.role === 'user' 
                ? 'bg-primary text-white rounded-tr-none' 
                : 'bg-white text-gray-800 border border-gray-100 rounded-tl-none'
            }`}>
              {msg.images && msg.images.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {msg.images.map((img, idx) => (
                    <img key={idx} src={img} alt={`User upload ${idx + 1}`} className="max-w-[150px] h-auto rounded-lg border border-white/20" />
                  ))}
                </div>
              )}
              <MarkdownRenderer content={msg.text} />
            </div>
          </div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-white p-4 rounded-2xl rounded-tl-none border border-gray-100 shadow-sm flex gap-1">
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.2s]"></div>
              <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce [animation-delay:0.4s]"></div>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="fixed bottom-0 left-0 right-0 max-w-md mx-auto p-4 bg-white border-t border-gray-100 z-30">
        {selectedImages.length > 0 && (
          <div className="px-4 py-2 flex flex-wrap gap-2 items-center">
            {selectedImages.map((img, idx) => (
              <div key={idx} className="relative">
                <img src={img} alt={`Preview ${idx + 1}`} className="h-16 w-16 object-cover rounded-lg border border-gray-200" />
                <button 
                  onClick={() => removeImage(idx)}
                  className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 shadow-sm"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            <p className="text-xs text-gray-500 w-full">{selectedImages.length}/20 ছবি যুক্ত করা হয়েছে (Ctrl+V)</p>
          </div>
        )}
        <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-2xl border border-gray-200 focus-within:border-primary transition-colors">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPaste={handlePaste}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            placeholder="MCQ বা সৃজনশীল প্রশ্ন লিখো..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-sm py-2 px-2 resize-none max-h-32 scrollbar-hide"
            rows={1}
          />

          <input 
            type="file" 
            accept="image/*" 
            multiple
            ref={fileInputRef} 
            onChange={handleFileSelect} 
            className="hidden" 
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2 text-gray-400 hover:text-primary transition-colors"
          >
            <ImageIcon size={20} />
          </button>

          <button
            onClick={handleSend}
            disabled={(!input.trim() && selectedImages.length === 0) || isTyping}
            className={`p-3 rounded-xl transition-all ${
              (input.trim() || selectedImages.length > 0) && !isTyping ? 'bg-primary text-white scale-100' : 'bg-gray-200 text-gray-400 scale-90'
            }`}
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default BanglaMaster;
