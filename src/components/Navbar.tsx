import { AlertTriangle, Mic, Sparkles, CheckCircle2, Calendar, Shield, MessageSquare, FileText, Zap, HardDrive } from 'lucide-react';
import { ActiveTab, Task } from '../types';

interface NavbarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  tasks: Task[];
  onTriggerTriage: () => void;
  isTriaging: boolean;
  onOpenVoiceBriefing: () => void;
}

export function Navbar({
  activeTab,
  setActiveTab,
  tasks,
  onTriggerTriage,
  isTriaging,
  onOpenVoiceBriefing
}: NavbarProps) {
  const panicCount = tasks.filter(t => t.aiPriority === 'PANIC' && t.status !== 'COMPLETED').length;
  const rescuedCount = tasks.filter(t => t.status === 'RESCUED' || t.status === 'COMPLETED').length;

  const tabs = [
    { id: 'TRIAGE', label: 'Crisis Triage', icon: AlertTriangle, badge: panicCount > 0 ? panicCount : undefined },
    { id: 'STUDIO', label: 'AI Deliverable Studio', icon: Sparkles },
    { id: 'SCHEDULE', label: 'Calendar Simulator', icon: Calendar },
    { id: 'HABITS', label: 'Habit Shield', icon: Shield },
    { id: 'COACH', label: 'AI Crisis Coach', icon: MessageSquare },
    { id: 'DRIVE', label: 'Google Drive Sync', icon: HardDrive },
    { id: 'SUBMISSION', label: 'Hackathon Submission Doc', icon: FileText, isSpecial: true }
  ];

  return (
    <header className="bg-slate-900 border-b border-slate-800 sticky top-0 z-40 text-slate-100 shadow-xl">
      {/* Top Banner for Hackathon Context */}
      <div className="bg-gradient-to-r from-amber-600 via-rose-600 to-indigo-600 px-4 py-1.5 text-xs font-semibold flex items-center justify-between shadow-inner">
        <div className="flex items-center gap-2">
          <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] uppercase tracking-wider font-bold">Vibe2Ship Hackathon</span>
          <span>Google Cloud & BlockseBlock Challenge • Problem Statement 1: The Last-Minute Life Saver</span>
        </div>
        <div className="hidden md:flex items-center gap-3 text-[11px] text-white/90">
          <span className="flex items-center gap-1"><Zap className="w-3 h-3 text-amber-300 fill-amber-300" /> Powered by Gemini 2.5 Flash</span>
          <span>•</span>
          <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-emerald-300" /> {rescuedCount} Deadlines Rescued</span>
        </div>
      </div>

      {/* Main Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/20 ring-2 ring-rose-400/30">
              <Zap className="w-6 h-6 text-slate-950 fill-slate-950" />
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
                ChronoRescue AI
              </h1>
              <p className="text-xs text-slate-400 font-medium">Autonomous Last-Minute Deadline Rescuer</p>
            </div>
          </div>

          {/* Quick Stats on Mobile */}
          <div className="flex md:hidden items-center gap-2">
            {panicCount > 0 && (
              <span className="bg-rose-500/20 text-rose-300 border border-rose-500/30 px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5" /> {panicCount} Panic
              </span>
            )}
          </div>
        </div>

        {/* Global Action Controls */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={onOpenVoiceBriefing}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-all hover:scale-105 active:scale-95 shadow-md"
            title="Listen to AI Voice Triage Briefing"
          >
            <Mic className="w-4 h-4 text-indigo-400 animate-pulse" />
            <span>Voice Briefing</span>
          </button>

          <button
            onClick={onTriggerTriage}
            disabled={isTriaging}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-all shadow-lg ${
              isTriaging
                ? 'bg-amber-600/50 text-white cursor-not-allowed'
                : 'bg-gradient-to-r from-rose-600 via-amber-600 to-rose-600 text-white hover:brightness-110 hover:shadow-rose-600/30 active:scale-95 animate-shimmer bg-[length:200%_100%]'
            }`}
          >
            <Sparkles className={`w-4 h-4 ${isTriaging ? 'animate-spin' : ''}`} />
            <span>{isTriaging ? 'Agentic Triage in Progress...' : '🚨 AGENTIC PANIC TRIAGE'}</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-slate-950/60 border-t border-slate-800/80 px-4 sm:px-6 lg:px-8">
        <nav className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto py-2 scrollbar-none">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as ActiveTab)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  isActive
                    ? tab.isSpecial
                      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-lg shadow-indigo-600/20'
                      : 'bg-slate-800 text-rose-400 border border-rose-500/30 shadow-md'
                    : tab.isSpecial
                    ? 'text-purple-300 hover:bg-purple-900/30 border border-purple-500/30'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? (tab.isSpecial ? 'text-white' : 'text-rose-400') : ''}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span className="bg-rose-500 text-white text-[10px] font-black px-1.5 py-0.2 rounded-full shadow">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
