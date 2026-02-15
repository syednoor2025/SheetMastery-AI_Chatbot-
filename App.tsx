
import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import MessageBubble from './components/MessageBubble';
import { ChatMessage, Role } from './types';
import { SpreadsheetChatService } from './services/geminiService';
import { MASTERY_CATEGORIES, TIKTOK_URL, TIKTOK_HANDLE } from './constants';

const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatServiceRef = useRef<SpreadsheetChatService | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initialize service once
  useEffect(() => {
    chatServiceRef.current = new SpreadsheetChatService();
    // Initial greeting
    setMessages([{
      id: 'welcome',
      role: Role.MODEL,
      text: `Welcome to the SheetMastery Knowledge Engine! 🚀\n\nI am synced with all @sheetmastery1 tutorials. I'm ready to turn your messy data into a professional dashboard in seconds. \n\nWhat video trick should we implement today?`,
      timestamp: new Date()
    }]);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (text: string = input) => {
    if (!text.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: Role.USER,
      text: text.trim(),
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const thinkingId = 'thinking-' + Date.now();
    setMessages(prev => [...prev, {
      id: thinkingId,
      role: Role.MODEL,
      text: '',
      timestamp: new Date(),
      isThinking: true
    }]);

    try {
      if (!chatServiceRef.current) throw new Error("Service not initialized");

      let fullResponse = '';
      const stream = chatServiceRef.current.sendMessageStream(text);
      
      for await (const chunk of stream) {
        fullResponse += chunk;
        setMessages(prev => {
          const filtered = prev.filter(m => m.id !== thinkingId);
          const existingResponse = filtered.find(m => m.id === 'response-' + thinkingId);
          
          if (existingResponse) {
            return filtered.map(m => m.id === existingResponse.id ? { ...m, text: fullResponse } : m);
          } else {
            return [...filtered, {
              id: 'response-' + thinkingId,
              role: Role.MODEL,
              text: fullResponse,
              timestamp: new Date()
            }];
          }
        });
      }
    } catch (error) {
      setMessages(prev => {
        const filtered = prev.filter(m => m.id !== thinkingId);
        return [...filtered, {
          id: 'error-' + Date.now(),
          role: Role.MODEL,
          text: "I hit a snag calculating that. One of our formulas might be too powerful! Try again. 🛠️",
          timestamp: new Date()
        }];
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen max-w-4xl mx-auto bg-gray-50 dark:bg-gray-950 overflow-hidden shadow-2xl transition-colors duration-200">
      <Header />

      {/* Chat History */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 bg-gray-50 dark:bg-gray-950 transition-colors duration-200">
        {messages.length === 1 && (
          <div className="animate-in fade-in zoom-in duration-500">
            {/* Training Status Badge */}
            <div className="mb-6 flex justify-center">
              <div className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-widest border border-green-200 dark:border-green-800 flex items-center gap-2">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                </span>
                Fully Synced with @sheetmastery1 Feed
              </div>
            </div>

            {/* Main TikTok Promo */}
            <div className="mb-6 bg-black dark:bg-gray-900 rounded-2xl p-6 text-white shadow-xl relative overflow-hidden group border border-white/10">
               <div className="relative z-10">
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-red-500 text-[10px] font-black px-2 py-0.5 rounded">LIVE</span>
                  <h3 className="text-xl font-bold italic tracking-tight">VIDEO MASTERCLASS</h3>
                </div>
                <p className="text-gray-400 text-sm mb-4 max-w-md">I've analyzed every video from the profile to provide you with the exact formulas and shortcuts we teach on TikTok.</p>
                <div className="flex gap-3">
                  <a 
                    href={TIKTOK_URL} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-white text-black px-5 py-2.5 rounded-xl font-bold text-sm hover:scale-105 transition-transform"
                  >
                    Watch Tutorials
                  </a>
                  <button 
                    onClick={() => handleSend("Explain the 'Checkbox Trick' from your viral video.")}
                    className="inline-flex items-center gap-2 bg-gray-800 text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:bg-gray-700 transition-all border border-gray-700"
                  >
                    Learn Viral Trick
                  </button>
                </div>
               </div>
               <div className="absolute top-[-20%] right-[-10%] opacity-20 transform rotate-12 group-hover:scale-110 transition-transform duration-700 pointer-events-none">
                  <svg className="w-56 h-56" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.9-.32-1.98-.23-2.81.33-.85.51-1.44 1.43-1.58 2.41-.12.92.17 1.89.78 2.57.57.67 1.41 1.05 2.29 1.05.7-.02 1.39-.3 1.9-.78.58-.54.91-1.28 1.03-2.05.14-1.03.11-2.06.11-3.09 0-5.22-.01-10.44-.02-15.65h.04z" />
                  </svg>
               </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {MASTERY_CATEGORIES.map((topic, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(topic.prompt)}
                  className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 p-5 rounded-2xl text-left hover:border-green-500 dark:hover:border-green-400 hover:shadow-lg transition-all group relative overflow-hidden"
                >
                  <div className="relative z-10">
                    <div className="w-10 h-10 bg-gray-100 dark:bg-gray-800 rounded-xl flex items-center justify-center text-xl mb-4 group-hover:scale-110 transition-transform">
                      {topic.icon}
                    </div>
                    <div className="font-bold text-gray-900 dark:text-gray-100 mb-1">{topic.title}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 italic">"{topic.prompt}"</div>
                  </div>
                  <div className="absolute right-[-10px] bottom-[-10px] text-gray-100 dark:text-gray-800/20 text-6xl font-black italic select-none">
                    {idx + 1}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-4">
          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} />
          ))}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="p-4 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 transition-colors duration-200">
        <div className="relative flex items-end gap-2 max-w-3xl mx-auto">
          <div className="flex-1 relative group">
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask for a video formula..."
              rows={1}
              className="w-full pl-4 pr-12 py-3 bg-gray-100 dark:bg-gray-800 border-none rounded-2xl focus:ring-2 focus:ring-green-500 dark:focus:ring-green-600 resize-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-500 text-sm sm:text-base max-h-32 text-gray-900 dark:text-gray-100"
              style={{ minHeight: '48px' }}
            />
            <div className="absolute right-2 bottom-2 text-[10px] text-gray-400 dark:text-gray-500 hidden group-focus-within:block font-medium">
              Enter to send
            </div>
          </div>
          
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className={`p-3 rounded-2xl transition-all ${
              !input.trim() || isLoading 
                ? 'bg-gray-200 dark:bg-gray-800 text-gray-400 dark:text-gray-600' 
                : 'bg-green-600 text-white hover:bg-green-700 shadow-lg shadow-green-200 dark:shadow-none'
            }`}
          >
            {isLoading ? (
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path d="M10.894 2.553a1 1 0 00-1.788 0l-7 14a1 1 0 001.169 1.409l5-1.429A1 1 0 009 15.571V11a1 1 0 112 0v4.571a1 1 0 00.725.962l5 1.428a1 1 0 001.17-1.408l-7-14z" />
              </svg>
            )}
          </button>
        </div>
        <div className="flex flex-col sm:flex-row justify-center items-center gap-1 sm:gap-4 mt-2">
            <p className="text-[10px] text-center text-gray-400 dark:text-gray-500">
              Training data updated: <span className="text-green-600 dark:text-green-400 font-bold">TODAY</span>
            </p>
            <a href={TIKTOK_URL} target="_blank" rel="noopener noreferrer" className="text-[10px] text-green-600 dark:text-green-400 font-bold hover:underline">
               Visit @sheetmastery1 profile
            </a>
        </div>
      </footer>
    </div>
  );
};

export default App;
