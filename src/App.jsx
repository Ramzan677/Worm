import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, MessageSquare, Menu, X, ExternalLink, Loader2, Github, MessageCircle } from 'lucide-react';

export default function App() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'system',
      content: "Hello! I am your WormGPT assistant. How can I help you today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMessage = {
      id: Date.now(),
      role: 'user',
      content: input,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // API Call
      const encodedPrompt = encodeURIComponent(input);
      const url = `https://ai-chat.apisimpacientes.workers.dev/chat?model=wormgpt&prompt=${encodedPrompt}`;

      const response = await fetch(url);
      
      let aiResponseText = "Sorry, I couldn't understand the response.";

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.indexOf("application/json") !== -1) {
        const data = await response.json();
        aiResponseText = data.response || data.content || data.message || JSON.stringify(data);
      } else {
        aiResponseText = await response.text();
      }

      const botMessage = {
        id: Date.now() + 1,
        role: 'bot',
        content: aiResponseText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, botMessage]);

    } catch (error) {
      console.error("API Error:", error);
      const errorMessage = {
        id: Date.now() + 1,
        role: 'bot',
        content: "I apologize, but I encountered an error connecting to the server. Please try again later.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isError: true
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-900 text-slate-100 font-sans overflow-hidden">
      {/* Header */}
      <header className="flex-none bg-slate-800/80 backdrop-blur-md border-b border-slate-700 p-4 shadow-lg z-20">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <div className="bg-emerald-500/10 p-2 rounded-lg border border-emerald-500/20">
              <Bot className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                WormGPT
              </h1>
              <p className="text-xs text-slate-400 font-medium tracking-wide">
                Developed by Ramzan Ahsan
              </p>
            </div>
          </div>
          
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="md:hidden p-2 hover:bg-slate-700 rounded-full transition-colors"
          >
            {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden max-w-5xl mx-auto w-full relative">
        <main className="flex-1 flex flex-col relative w-full">
          <div className="flex-1 overflow-y-auto p-4 space-y-6 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
            {messages.map((msg) => (
              <div 
                key={msg.id} 
                className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-in fade-in slide-in-from-bottom-4 duration-300`}
              >
                {msg.role === 'bot' && (
                  <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0 mt-1 shadow-sm">
                    <Bot size={16} className="text-emerald-400" />
                  </div>
                )}
                
                <div 
                  className={`flex flex-col max-w-[85%] md:max-w-[70%] ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div 
                    className={`px-5 py-3 rounded-2xl shadow-md text-sm md:text-base leading-relaxed
                      ${msg.role === 'user' 
                        ? 'bg-gradient-to-br from-emerald-600 to-emerald-700 text-white rounded-tr-sm' 
                        : msg.isError 
                          ? 'bg-red-900/20 border border-red-500/30 text-red-200 rounded-tl-sm'
                          : 'bg-slate-800 border border-slate-700 text-slate-200 rounded-tl-sm'
                      }`}
                  >
                    {msg.content}
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 px-1">
                    {msg.timestamp}
                  </span>
                </div>

                {msg.role === 'user' && (
                  <div className="w-8 h-8 rounded-full bg-emerald-900/30 border border-emerald-500/30 flex items-center justify-center flex-shrink-0 mt-1">
                    <User size={16} className="text-emerald-400" />
                  </div>
                )}
              </div>
            ))}
            
            {isLoading && (
              <div className="flex gap-4 animate-pulse">
                <div className="w-8 h-8 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
                  <Bot size={16} className="text-emerald-400" />
                </div>
                <div className="bg-slate-800/50 border border-slate-700/50 px-4 py-3 rounded-2xl rounded-tl-sm flex items-center gap-2">
                  <div className="w-2 h-2 bg-emerald-400/50 rounded-full animate-bounce delay-0"></div>
                  <div className="w-2 h-2 bg-emerald-400/50 rounded-full animate-bounce delay-150"></div>
                  <div className="w-2 h-2 bg-emerald-400/50 rounded-full animate-bounce delay-300"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-4 bg-slate-900/90 backdrop-blur-sm border-t border-slate-800 z-10">
            <div className="max-w-3xl mx-auto relative flex items-center gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type your message here..."
                disabled={isLoading}
                className="w-full bg-slate-800 text-slate-200 placeholder-slate-500 border border-slate-700 rounded-xl py-3.5 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all shadow-inner"
              />
              <button
                onClick={handleSend}
                disabled={isLoading || !input.trim()}
                className="absolute right-2 p-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all hover:scale-105 active:scale-95 shadow-lg shadow-emerald-900/20"
              >
                {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
              </button>
            </div>
            <p className="text-center text-[10px] text-slate-600 mt-2">
              AI generated content may be inaccurate. Please verify important information.
            </p>
          </div>
        </main>
      </div>

      <footer className="bg-slate-950 border-t border-slate-800 py-3 px-4">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row justify-between items-center gap-2">
          <p className="text-slate-500 text-xs">
            © {new Date().getFullYear()} WormGPT. All rights reserved.
          </p>
          
          <a 
            href="https://chat.whatsapp.com/LoafyPWMGOv88oElxdwOB8" 
            target="_blank" 
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-4 py-1.5 bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold rounded-full transition-all hover:shadow-[0_0_15px_rgba(37,211,102,0.4)] group"
          >
            <MessageCircle size={14} className="group-hover:rotate-12 transition-transform" />
            Join WhatsApp Group
          </a>
        </div>
      </footer>
    </div>
  );
}
