
import React, { useState, useEffect, useRef } from 'react';
import { Message, ChatSession } from './types';
import { sendMessageToGemini } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Initial greeting
  useEffect(() => {
    setMessages([
      {
        role: 'model',
        text: "Hello! I'm the Sradex AI Assistant. How can I help you today? I can provide information about our training programs, internship opportunities, software services, and more.",
        timestamp: new Date()
      }
    ]);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSendMessage = async (text: string) => {
    const userMessage: Message = {
      role: 'user',
      text,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const response = await sendMessageToGemini(text, history);
      
      const modelMessage: Message = {
        role: 'model',
        text: response.text,
        sources: response.sources,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, modelMessage]);
    } catch (error: any) {
      setMessages(prev => [...prev, {
        role: 'model',
        text: "I'm sorry, I encountered an error. Please try again in a moment.",
        timestamp: new Date(),
        isError: true
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const clearChat = () => {
    if (window.confirm('Are you sure you want to clear this conversation?')) {
      setMessages([
        {
          role: 'model',
          text: "Conversation cleared. How else can I help you today?",
          timestamp: new Date()
        }
      ]);
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden">
      {/* Sidebar Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:static inset-y-0 left-0 w-72 bg-white border-r z-50 transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="h-full flex flex-col p-4">
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
              <i className="fas fa-graduation-cap text-lg"></i>
            </div>
            <div>
              <h1 className="font-bold text-slate-800 leading-tight">Sradex AI</h1>
              <p className="text-[10px] text-slate-400 font-medium uppercase tracking-tighter">Learning Assistant</p>
            </div>
          </div>

          <nav className="flex-grow space-y-2">
            <button 
              onClick={clearChat}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-50 transition-all group"
            >
              <i className="fas fa-plus text-xs text-slate-400 group-hover:text-indigo-600"></i>
              New Chat
            </button>
            <div className="pt-4 pb-2 px-3">
              <p className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">About Sradex</p>
            </div>
            <a href="https://sradex.com" target="_blank" className="block px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-50 transition-all">
              <i className="fas fa-globe w-5 text-indigo-500 mr-1"></i> Official Website
            </a>
            <a href="#" className="block px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-50 transition-all">
              <i className="fas fa-book w-5 text-indigo-500 mr-1"></i> Course Catalog
            </a>
            <a href="#" className="block px-3 py-2.5 rounded-xl text-sm text-slate-600 hover:bg-slate-50 transition-all">
              <i className="fas fa-users w-5 text-indigo-500 mr-1"></i> For Corporates
            </a>
          </nav>

          <div className="mt-auto p-4 bg-indigo-50 rounded-2xl">
            <p className="text-xs font-semibold text-indigo-900 mb-1">Need live help?</p>
            <p className="text-[11px] text-indigo-700 leading-relaxed mb-3">Contact Sradex directly for personalized guidance.</p>
            <button className="w-full py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700 transition-colors shadow-sm">
              Contact Us
            </button>
          </div>
        </div>
      </aside>

      {/* Main Chat Area */}
      <main className="flex-grow flex flex-col h-full bg-slate-50 relative">
        {/* Header */}
        <header className="h-16 flex items-center justify-between px-4 lg:px-8 border-b bg-white/80 backdrop-blur-md z-30 sticky top-0">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden p-2 text-slate-500 hover:bg-slate-100 rounded-lg"
            >
              <i className="fas fa-bars"></i>
            </button>
            <div>
              <h2 className="font-bold text-slate-800 flex items-center gap-2">
                Learning Assistant
                <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
              </h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all">
              <i className="fas fa-share-nodes"></i>
            </button>
            <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all">
              <i className="fas fa-ellipsis-v"></i>
            </button>
          </div>
        </header>

        {/* Messages */}
        <div 
          ref={scrollRef}
          className="flex-grow overflow-y-auto px-4 py-8 lg:px-12 custom-scrollbar"
        >
          <div className="max-w-4xl mx-auto">
            {messages.map((msg, idx) => (
              <ChatMessage key={idx} message={msg} />
            ))}
            {isLoading && (
              <div className="flex justify-start mb-6">
                <div className="flex flex-row">
                  <div className="flex-shrink-0 h-10 w-10 rounded-full bg-indigo-600 text-white mr-3 flex items-center justify-center shadow-sm">
                    <i className="fas fa-robot text-sm"></i>
                  </div>
                  <div className="bg-white border border-slate-100 px-4 py-3 rounded-2xl rounded-tl-none shadow-sm flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce"></div>
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                    <div className="w-1.5 h-1.5 bg-slate-300 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Input */}
        <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
      </main>
    </div>
  );
};

export default App;
