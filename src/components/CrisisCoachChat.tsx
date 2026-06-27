import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, Sparkles, Bot, User, Zap, ShieldAlert, RefreshCw } from 'lucide-react';
import { ChatMessage, Task } from '../types';

interface CrisisCoachChatProps {
  tasks: Task[];
}

export function CrisisCoachChat({ tasks }: CrisisCoachChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm1',
      role: 'model',
      text: `🚨 Welcome to Chrono Coach! I see you have ${tasks.filter(t=>t.status!=='COMPLETED').length} active deliverables on your plate. Take a deep breath. Which one is causing the most chest tightness right now? Let's break it down into a 3-step action plan.`,
      timestamp: 'Just now'
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, text: m.text }));
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history,
          message: query,
          activeTasksCount: tasks.length
        })
      });

      const data = await res.json();
      if (data.success) {
        setMessages(prev => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'model',
            text: data.reply,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      } else {
        setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `❌ Error: ${data.error}`, timestamp: 'now' }]);
      }
    } catch (err: any) {
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'model', text: `❌ Network error: ${err.message}`, timestamp: 'now' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const quickPrompts = [
    "I have 1 hour left and haven't started. What do I do?",
    "Give me an apology template for my manager",
    "How do I overcome writer's block right now?",
    "Generate a 15-minute sprint checklist"
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 h-[700px] flex flex-col">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex items-center justify-between shadow-xl shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-rose-600 flex items-center justify-center shadow-lg">
            <Bot className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              Chrono AI Coach <span className="bg-emerald-500/20 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full border border-emerald-500/30">● 24/7 Active</span>
            </h2>
            <p className="text-xs text-slate-400">Psychological intervention & rapid micro-action planning</p>
          </div>
        </div>
      </div>

      {/* Messages Canvas */}
      <div className="flex-1 bg-slate-950 border border-slate-800 rounded-3xl p-6 overflow-y-auto space-y-4 shadow-inner">
        {messages.map((m) => {
          const isUser = m.role === 'user';
          return (
            <div key={m.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center shrink-0 mt-1 shadow">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div className={`max-w-xl p-4 sm:p-5 rounded-2xl text-xs sm:text-sm leading-relaxed shadow-md whitespace-pre-wrap ${
                isUser 
                  ? 'bg-gradient-to-r from-rose-600 to-amber-600 text-white rounded-br-none font-medium' 
                  : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-bl-none font-normal'
              }`}>
                {m.text}
                <div className={`text-[10px] mt-2 text-right ${isUser ? 'text-white/70' : 'text-slate-500'}`}>{m.timestamp}</div>
              </div>
              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}
        {isLoading && (
          <div className="flex gap-3 items-center text-slate-400 text-xs pl-2 animate-pulse">
            <RefreshCw className="w-4 h-4 animate-spin text-rose-500" />
            <span>Chrono Coach is calculating your next escape vector...</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 shrink-0 scrollbar-none">
        {quickPrompts.map((qp, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(qp)}
            disabled={isLoading}
            className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-medium whitespace-nowrap transition-all shadow-sm hover:border-slate-700"
          >
            💡 {qp}
          </button>
        ))}
      </div>

      {/* Input */}
      <div className="flex items-center gap-3 shrink-0">
        <input
          type="text"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' && input) handleSend();
          }}
          placeholder="Type your emergency query..."
          className="flex-1 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-indigo-500 shadow-xl"
        />
        <button
          onClick={() => handleSend()}
          disabled={!input.trim() || isLoading}
          className="p-4 rounded-2xl bg-gradient-to-r from-rose-600 to-amber-600 hover:brightness-110 text-white shadow-lg transition-all active:scale-95 disabled:opacity-50"
        >
          <Send className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
