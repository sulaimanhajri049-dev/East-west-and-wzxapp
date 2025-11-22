import React, { useState, useRef, useEffect } from 'react';
import { generateComeback } from '../services/geminiService';
import { WZXLogo } from './Logo';
import { ArrowLeft, Send, MessageSquare } from 'lucide-react';

interface WZXAppProps {
  onBack: () => void;
  t: any;
}

export const WZXApp: React.FC<WZXAppProps> = ({ onBack, t }) => {
  const [dialect, setDialect] = useState<string | null>(null);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<{ text: string; isUser: boolean }[]>([]);
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const dialects = [
    { id: 'saudi', label: t.wzxDialects.saudi },
    { id: 'egyptian', label: t.wzxDialects.egyptian },
    { id: 'kuwaiti', label: t.wzxDialects.kuwaiti },
    { id: 'syrian', label: t.wzxDialects.syrian },
    { id: 'bedouin', label: t.wzxDialects.bedouin },
    { id: 'formal', label: t.wzxDialects.formal },
  ];

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!inputText.trim() || !dialect) return;

    const userMsg = inputText;
    setInputText('');
    setMessages(prev => [...prev, { text: userMsg, isUser: true }]);
    setLoading(true);

    const response = await generateComeback(userMsg, dialect);

    setMessages(prev => [...prev, { text: response, isUser: false }]);
    setLoading(false);
  };

  // Phase 1: Dialect Selection
  if (!dialect) {
    return (
      <div className="w-full max-w-2xl p-6 animate-fade-in flex flex-col items-center">
        <button onClick={onBack} className="self-start mb-6 text-gray-400 hover:text-white flex items-center gap-2">
            <ArrowLeft size={20} /> {t.back}
        </button>

        <div className="text-center mb-10">
            <WZXLogo size="lg" className="mb-6" />
            <h2 className="text-4xl font-bold text-green-400 mb-2">{t.wzxWelcome}</h2>
            <p className="text-xl text-gray-300">{t.wzxSelectDialect}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 w-full">
            {dialects.map((d) => (
                <button
                    key={d.id}
                    onClick={() => setDialect(d.label)}
                    className="p-6 bg-navy-800 border-2 border-green-500/30 hover:border-green-500 rounded-xl text-xl font-bold hover:bg-navy-700 transition-all transform hover:scale-105"
                >
                    {d.label}
                </button>
            ))}
        </div>
      </div>
    );
  }

  // Phase 2: Chat Interface
  return (
    <div className="w-full max-w-2xl h-[80vh] flex flex-col bg-navy-900 rounded-2xl overflow-hidden border border-gray-700 shadow-2xl animate-fade-in relative">
      
      {/* Header */}
      <div className="bg-navy-800 p-4 border-b border-gray-700 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <button onClick={() => setDialect(null)} className="text-gray-400 hover:text-white">
                <ArrowLeft size={20} />
            </button>
            <div>
                <h3 className="font-bold text-white">WZX AI</h3>
                <p className="text-xs text-green-400">{dialect}</p>
            </div>
        </div>
        <WZXLogo size="sm" />
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-navy-900/50 relative">
         {/* Matrix-like Background Effect */}
         <div className="absolute inset-0 opacity-5 pointer-events-none font-mono text-green-500 text-xs overflow-hidden break-words z-0">
            {Array(200).fill(0).map((_, i) => <span key={i}>{Math.random() > 0.5 ? '1' : '0'} </span>)}
         </div>

         {messages.length === 0 && (
             <div className="flex flex-col items-center justify-center h-full text-gray-500 z-10 relative">
                 <MessageSquare size={48} className="mb-2 opacity-50" />
                 <p>{t.wzxInputPlaceholder}</p>
             </div>
         )}

         {messages.map((msg, idx) => (
             <div key={idx} className={`flex w-full ${msg.isUser ? 'justify-start' : 'justify-end'} z-10 relative`}>
                 <div className={`max-w-[80%] p-3 rounded-2xl ${msg.isUser ? 'bg-gray-700 text-white rounded-bl-none' : 'bg-green-600 text-white rounded-br-none shadow-[0_0_10px_rgba(22,163,74,0.3)]'}`}>
                     {msg.text}
                 </div>
             </div>
         ))}
         
         {loading && (
            <div className="flex justify-end z-10 relative">
                <div className="bg-green-600/50 p-3 rounded-2xl rounded-br-none">
                    <div className="flex gap-1">
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce"></div>
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-75"></div>
                        <div className="w-2 h-2 bg-white rounded-full animate-bounce delay-150"></div>
                    </div>
                </div>
            </div>
         )}
         <div ref={chatEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 bg-navy-800 border-t border-gray-700 flex gap-2 z-20">
        <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={t.wzxInputPlaceholder}
            className="flex-1 bg-navy-900 border border-gray-600 rounded-full px-4 py-3 text-white focus:border-green-500 outline-none transition-colors"
        />
        <button 
            onClick={handleSend}
            disabled={!inputText.trim() || loading}
            className="bg-green-600 hover:bg-green-500 disabled:opacity-50 disabled:cursor-not-allowed text-white p-3 rounded-full transition-colors shadow-lg"
        >
            <Send size={20} className="rtl:rotate-180" />
        </button>
      </div>
    </div>
  );
};
