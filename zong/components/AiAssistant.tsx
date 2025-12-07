
import React, { useState, useEffect, useRef } from 'react';
import { sendMessageToGemini } from '../services/geminiService';
import { ChatMessage } from '../types';
import { Send, Bot, User, Loader2, Info, AlertTriangle, Settings } from 'lucide-react';

const AiAssistant: React.FC = () => {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: "Hello. I am your Network Operations AI. \n\nIf you are on mobile:\n1. Go to 'Proxy Config' in the menu.\n2. Copy the Shadowrocket URI.\n3. Open Shadowrocket to import.\n\nI can also help you setup custom DNS servers or debug routing chains. What do you need?",
      timestamp: Date.now()
    }
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Check for API Key on mount
  useEffect(() => {
    // In Vite + Cloudflare, process.env.API_KEY is replaced at build time
    // If it's undefined or empty string, we warn the user.
    if (!process.env.API_KEY) {
       const warningMsg: ChatMessage = {
          id: 'system-warning',
          role: 'model',
          text: "⚠️ **API Key Configuration Required**\n\nThe AI Assistant is currently offline because the API Key is missing.\n\n**How to fix in Cloudflare Pages:**\n1. Go to **Settings** -> **Environment variables**.\n2. Click **Add variable**.\n3. Variable name: `API_KEY`\n4. Value: Your Google Gemini API Key.\n5. Go to **Deployments** and **Retry** the latest deployment.",
          timestamp: Date.now()
       };
       setMessages(prev => [...prev, warningMsg]);
    }
  }, []);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    if (!process.env.API_KEY) {
      alert("Please configure the API_KEY in Cloudflare Settings first.");
      return;
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    const history = messages.filter(m => m.id !== 'system-warning').map(m => ({
      role: m.role,
      parts: [{ text: m.text }]
    }));
    
    try {
      const responseText = await sendMessageToGemini(history, userMsg.text);
      
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
        timestamp: Date.now()
      };
      
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Connection Error: Unable to reach the AI service. Please check your network or API Key quota.",
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-900/50 rounded-xl border border-slate-700 overflow-hidden max-w-4xl mx-auto shadow-lg">
      {/* Header */}
      <div className="p-3 md:p-4 bg-slate-800 border-b border-slate-700 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Bot className="text-cyan-400" size={20} />
          <h2 className="font-bold text-slate-100 text-sm md:text-base">Network Engineer AI</h2>
        </div>
        <div className="text-[10px] md:text-xs text-slate-500 flex items-center gap-1">
          <Info size={12} />
          <span>Gemini 2.5 Flash</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-3 md:p-4 space-y-4 scroll-smooth">
        {messages.map((msg) => {
          const isWarning = msg.id === 'system-warning';
          return (
            <div 
              key={msg.id} 
              className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div className={`
                w-8 h-8 rounded-full flex items-center justify-center shrink-0
                ${msg.role === 'user' ? 'bg-indigo-600' : isWarning ? 'bg-yellow-900/50' : 'bg-slate-700'}
              `}>
                {msg.role === 'user' ? <User size={16} /> : isWarning ? <AlertTriangle size={16} className="text-yellow-500"/> : <Bot size={16} className="text-cyan-400" />}
              </div>
              
              <div className={`
                max-w-[85%] md:max-w-[80%] p-3 rounded-lg text-sm leading-relaxed whitespace-pre-wrap shadow-sm
                ${msg.role === 'user' 
                  ? 'bg-indigo-600/20 border border-indigo-500/50 text-indigo-100' 
                  : isWarning 
                    ? 'bg-yellow-900/10 border border-yellow-500/30 text-yellow-200'
                    : 'bg-slate-800 border border-slate-700 text-slate-300'}
              `}>
                {msg.text}
              </div>
            </div>
          );
        })}
        {loading && (
           <div className="flex gap-3">
             <div className="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center shrink-0">
               <Bot size={16} className="text-cyan-400" />
             </div>
             <div className="bg-slate-800 border border-slate-700 p-3 rounded-lg flex items-center">
               <Loader2 className="animate-spin text-slate-400" size={16} />
               <span className="text-xs text-slate-500 ml-2">Thinking...</span>
             </div>
           </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 md:p-4 bg-slate-800 border-t border-slate-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={process.env.API_KEY ? "Ask about DNS or Proxy setup..." : "API Key Required..."}
            disabled={!process.env.API_KEY}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white text-sm focus:outline-none focus:border-cyan-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <button
            onClick={handleSend}
            disabled={loading || !process.env.API_KEY}
            className="bg-cyan-600 hover:bg-cyan-500 text-white px-4 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default AiAssistant;
