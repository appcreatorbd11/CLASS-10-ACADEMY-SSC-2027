import React, { useState, useRef, useEffect } from 'react';
import { User, Subject, Message } from '../types';
import { Send, ArrowLeft, Bot, User as UserIcon, BrainCircuit, Mic, MicOff, Image as ImageIcon, X, Bold, Italic, Code } from 'lucide-react';
import { chatWithAiStream } from '../services/geminiService';
import MarkdownRenderer from '../components/MarkdownRenderer';

interface Props {
  user: User;
  initialSubject: Subject;
  onBack: () => void;
}

const Chat: React.FC<Props> = ({ user, initialSubject, onBack }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'model',
      text: `হ্যালো! আমি তোমার ${initialSubject} স্টাডি বাডি। আজ আমরা কি নিয়ে আলোচনা করব?`,
      timestamp: Date.now()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [thinkingMode, setThinkingMode] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [selectedImages, setSelectedImages] = useState<string[]>([]);
  const recognitionRef = useRef<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Determine if we should default to thinking mode based on subject
  useEffect(() => {
    if ([Subject.MATH, Subject.HIGHER_MATH, Subject.PHYSICS, Subject.CHEMISTRY].includes(initialSubject)) {
      setThinkingMode(true);
    }
  }, [initialSubject]);

  const toggleListening = () => {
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
      setInput(prev => prev ? `${prev} ${transcript}` : transcript);
    };

    recognitionRef.current = recognition;
    recognition.start();
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const items = e.clipboardData.items;
    const newImages: string[] = [];
    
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

  const applyFormatting = (format: 'bold' | 'italic' | 'code') => {
    const textarea = inputRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart || 0;
    const end = textarea.selectionEnd || 0;
    const selectedText = input.substring(start, end);
    
    let formattedText = '';
    let cursorOffset = 0;

    switch (format) {
      case 'bold':
        formattedText = `**${selectedText}**`;
        cursorOffset = 2;
        break;
      case 'italic':
        formattedText = `*${selectedText}*`;
        cursorOffset = 1;
        break;
      case 'code':
        formattedText = `\`${selectedText}\``;
        cursorOffset = 1;
        break;
    }

    const newInput = input.substring(0, start) + formattedText + input.substring(end);
    setInput(newInput);

    // Focus back and set selection
    setTimeout(() => {
      textarea.focus();
      if (selectedText) {
        textarea.setSelectionRange(start + formattedText.length, start + formattedText.length);
      } else {
        textarea.setSelectionRange(start + cursorOffset, start + cursorOffset);
      }
    }, 0);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && selectedImages.length === 0) || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now(),
      images: selectedImages.length > 0 ? [...selectedImages] : undefined
    };

    setMessages(prev => [...prev, userMsg]);
    
    const imagesData = selectedImages.map(img => {
      const mimeType = img.substring(img.indexOf(':') + 1, img.indexOf(';'));
      const data = img.substring(img.indexOf(',') + 1);
      return { mimeType, data };
    });

    setInput('');
    setSelectedImages([]);
    setIsLoading(true);

    // Create a placeholder for the AI response
    const aiMsgId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: aiMsgId,
      role: 'model',
      text: '',
      timestamp: Date.now(),
      isThinking: thinkingMode // Visual indicator only
    }]);

    try {
      // Prepare history for API
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));

      const stream = chatWithAiStream(history, userMsg.text, initialSubject, imagesData);
      
      let fullResponse = '';
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => prev.map(m => 
          m.id === aiMsgId ? { ...m, text: fullResponse, isThinking: false } : m
        ));
      }

    } catch (error) {
      console.error("Chat Error", error);
      setMessages(prev => prev.map(m => 
        m.id === aiMsgId ? { ...m, text: "দুঃখিত, সংযোগ বিচ্ছিন্ন হয়েছে।", isThinking: false } : m
      ));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-white">
      {/* Chat Header */}
      <div className="bg-primary px-4 py-3 flex items-center shadow-md z-10">
        <button onClick={onBack} className="text-white mr-3">
          <ArrowLeft size={24} />
        </button>
        <div className="flex-1">
          <h1 className="text-white font-bold text-lg">{initialSubject}</h1>
          <p className="text-green-100 text-xs">AI Study Assistant</p>
        </div>
        <button 
          onClick={() => setThinkingMode(!thinkingMode)}
          className={`p-2 rounded-full ${thinkingMode ? 'bg-white text-primary' : 'bg-primary/50 text-white/70'}`}
          title="Thinking Mode"
        >
          <BrainCircuit size={20} />
        </button>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`flex max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              
              <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 ${
                msg.role === 'user' ? 'bg-gray-200 ml-2' : 'bg-green-100 mr-2'
              }`}>
                {msg.role === 'user' ? <UserIcon size={16} /> : <Bot size={16} className="text-primary" />}
              </div>

              <div className={`rounded-2xl px-4 py-3 shadow-sm min-h-[3rem] ${
                msg.role === 'user' 
                  ? 'bg-primary text-white rounded-tr-none' 
                  : 'bg-white text-gray-800 rounded-tl-none border border-gray-100'
              }`}>
                {msg.images && msg.images.length > 0 && (
                  <div className="mb-2 flex flex-wrap gap-2">
                    {msg.images.map((img, idx) => (
                      <img key={idx} src={img} alt={`User upload ${idx + 1}`} className="max-w-[150px] h-auto rounded-lg border border-white/20" />
                    ))}
                  </div>
                )}
                {msg.isThinking ? (
                   <div className="flex items-center gap-2 text-gray-500 text-sm py-1">
                     <BrainCircuit size={16} className="animate-pulse text-purple-500" />
                     <span className="animate-pulse font-medium">গভীরভাবে ভাবছি...</span>
                   </div>
                ) : (
                  msg.role === 'model' && !msg.text ? (
                    <div className="flex items-center gap-2 text-gray-500 text-sm py-1">
                      <div className="flex space-x-1">
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                        <div className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                      </div>
                      <span className="text-xs font-medium">লিখছে...</span>
                    </div>
                  ) : (
                    msg.role === 'user' ? (
                      <p className="whitespace-pre-wrap text-sm">{msg.text}</p>
                    ) : (
                      <MarkdownRenderer content={msg.text} className="" />
                    )
                  )
                )}
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-3 bg-white border-t border-gray-100 mb-safe">
        {/* Formatting Toolbar */}
        <div className="flex items-center gap-1 mb-2 px-2">
          <button
            type="button"
            onClick={() => applyFormatting('bold')}
            className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors"
            title="Bold"
          >
            <Bold size={16} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('italic')}
            className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors"
            title="Italic"
          >
            <Italic size={16} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('code')}
            className="p-1.5 text-gray-500 hover:bg-gray-100 rounded transition-colors"
            title="Code"
          >
            <Code size={16} />
          </button>
          <div className="w-px h-4 bg-gray-200 mx-1"></div>
        </div>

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
        <form onSubmit={handleSend} className="flex items-center gap-2 bg-gray-100 rounded-full px-4 py-2 border border-gray-200 focus-within:ring-2 focus-within:ring-primary/20 focus-within:border-primary transition-all">
          <button
            type="button"
            onClick={toggleListening}
            className={`p-2 rounded-full transition-colors flex-shrink-0 ${isListening ? 'bg-red-500 text-white animate-pulse' : 'text-gray-400 hover:text-gray-600'}`}
          >
             {isListening ? <MicOff size={18} /> : <Mic size={18} />}
          </button>
          
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onPaste={handlePaste}
            placeholder="এখানে প্রশ্ন লিখো..."
            className="flex-1 bg-transparent border-none outline-none text-sm py-2"
            disabled={isLoading}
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
            <ImageIcon size={18} />
          </button>

          <button
            type="submit"
            disabled={(!input.trim() && selectedImages.length === 0) || isLoading}
            className={`p-2 rounded-full transition-colors flex-shrink-0 ${
              (input.trim() || selectedImages.length > 0) && !isLoading ? 'bg-primary text-white' : 'bg-gray-300 text-gray-500'
            }`}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default Chat;