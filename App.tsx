import React, { useState, useRef, useEffect } from 'react';
import { Scroll, BookOpen, Send, Settings } from 'lucide-react';
import { ChatMessage, AppState } from './types';
import { STORIES } from './constants';
import { ChatMessageBubble } from './components/ChatMessageBubble';
import { ingestDocuments, retrieveContext, getVectorStoreSize } from './services/ragEngine';
import { generateRAGResponse } from './services/geminiService';

const App: React.FC = () => {
  // State
  const [appState, setAppState] = useState<AppState>(AppState.IDLE);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Namaste! I am your Sanskrit RAG Assistant. I have read the stories of Kalidasa, the Foolish Servant, and others. Ask me anything about them!'
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  // Refs
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial Ingestion on Mount
  useEffect(() => {
    const init = async () => {
        setAppState(AppState.INGESTING);
        try {
          await ingestDocuments((msg) => setStatusMessage(msg));
          setAppState(AppState.READY);
          setStatusMessage(`Ready! ${getVectorStoreSize()} text chunks indexed.`);
        } catch (e) {
          setAppState(AppState.ERROR);
          setStatusMessage("Failed to ingest documents. Check API Key configuration.");
        }
    };
    init();
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || appState !== AppState.READY) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: inputValue
    };

    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    
    // Add Thinking Message
    const thinkingId = (Date.now() + 1).toString();
    setMessages(prev => [...prev, {
      id: thinkingId,
      role: 'assistant',
      text: '',
      isThinking: true
    }]);

    try {
      // 1. Retrieve
      const context = await retrieveContext(userMsg.text);
      
      // 2. Generate
      const contextString = context.join('\n\n');
      const rawResponse = await generateRAGResponse(userMsg.text, contextString);
      
      // 3. Parse (The prompt returns specific format)
      // We will just display the raw text beautifully, but we could parse specific fields if needed
      
      setMessages(prev => prev.map(msg => {
        if (msg.id === thinkingId) {
          return {
            ...msg,
            isThinking: false,
            text: rawResponse,
            contextUsed: context
          };
        }
        return msg;
      }));

    } catch (error) {
      console.error(error);
      setMessages(prev => prev.map(msg => {
        if (msg.id === thinkingId) {
          return {
            ...msg,
            isThinking: false,
            text: 'क्ष म्यताम् (Forgive me). I encountered an error retrieving the knowledge.'
          };
        }
        return msg;
      }));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar - Knowledge Base */}
      <div className="hidden md:flex flex-col w-80 bg-white border-r border-slate-200 h-full">
        <div className="p-6 border-b border-slate-100">
          <div className="flex items-center gap-2 text-saffron-700 mb-1">
            <BookOpen size={24} />
            <h1 className="font-bold text-xl tracking-tight">Sanskrit RAG</h1>
          </div>
          <p className="text-xs text-slate-500">Retrieval Augmented Generation</p>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <h2 className="text-xs font-semibold text-slate-400 uppercase tracking-wider px-2">Knowledge Base</h2>
          {STORIES.map(story => (
            <div key={story.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 hover:border-saffron-200 hover:shadow-sm transition-all cursor-default group">
              <div className="flex items-center gap-2 mb-2">
                <Scroll size={16} className="text-saffron-500" />
                <h3 className="font-bold text-slate-800 text-sm font-devanagari">{story.title.split('(')[0]}</h3>
              </div>
              <p className="text-xs text-slate-500 line-clamp-3 leading-relaxed">
                {story.contentEnglish}
              </p>
            </div>
          ))}
        </div>

        <div className="p-4 border-t border-slate-100 bg-slate-50">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Status:</span>
            <span className={`font-medium ${appState === AppState.READY ? 'text-green-600' : 'text-amber-600'}`}>
              {appState === AppState.READY ? 'Online' : appState}
            </span>
          </div>
          {statusMessage && <div className="mt-2 text-[10px] text-slate-400 truncate">{statusMessage}</div>}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col h-full relative">
        
        {/* Mobile Header */}
        <div className="md:hidden p-4 bg-white border-b border-slate-200 flex items-center justify-between">
           <div className="flex items-center gap-2 text-saffron-700">
            <BookOpen size={20} />
            <h1 className="font-bold">Sanskrit RAG</h1>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 scroll-smooth">
          <div className="max-w-3xl mx-auto">
            {messages.map(msg => (
              <ChatMessageBubble key={msg.id} message={msg} />
            ))}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-white border-t border-slate-200">
          <div className="max-w-3xl mx-auto relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Settings size={18} className="text-slate-400" />
            </div>
            <textarea
              className="w-full pl-10 pr-12 py-3 bg-slate-100 border-transparent focus:bg-white border focus:border-saffron-500 rounded-2xl resize-none outline-none text-slate-800 placeholder-slate-400 shadow-inner transition-all"
              rows={1}
              placeholder={appState === AppState.READY ? "Ask a question in Sanskrit or English..." : "Initializing system..."}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={appState !== AppState.READY}
            />
            <button 
              className={`absolute right-2 bottom-1.5 p-2 rounded-xl transition-colors ${
                inputValue.trim() && appState === AppState.READY 
                  ? 'bg-saffron-600 text-white hover:bg-saffron-700 shadow-md' 
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || appState !== AppState.READY}
            >
              <Send size={18} />
            </button>
          </div>
          <div className="max-w-3xl mx-auto mt-2 text-center">
             <p className="text-[10px] text-slate-400">
               AI can make mistakes. Check the context provided.
             </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default App;