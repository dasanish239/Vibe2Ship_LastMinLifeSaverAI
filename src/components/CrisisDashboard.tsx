import React, { useState } from 'react';
import { AlertTriangle, Clock, Sparkles, CheckCircle2, Plus, ArrowRight, Play, ShieldAlert, Zap, BookOpen } from 'lucide-react';
import { Task, PriorityLevel, DeliverableType } from '../types';

interface CrisisDashboardProps {
  tasks: Task[];
  onAddTask: (task: Omit<Task, 'id' | 'status'>) => void;
  onUpdateStatus: (id: string, status: Task['status']) => void;
  onSelectTaskForStudio: (task: Task, autoDraftType?: DeliverableType) => void;
  triageSummary?: string;
  urgencyScore?: number;
  scheduleHacks?: string[];
}

export function CrisisDashboard({
  tasks,
  onAddTask,
  onUpdateStatus,
  onSelectTaskForStudio,
  triageSummary,
  urgencyScore = 88,
  scheduleHacks = []
}: CrisisDashboardProps) {
  const [filter, setFilter] = useState<'ALL' | PriorityLevel | 'RESCUED'>('ALL');
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<Task['category']>('Work');
  const [newDue, setNewDue] = useState('In 2 hours');
  const [newMins, setNewMins] = useState(45);
  const [showAddForm, setShowAddForm] = useState(false);
  const [activeTimerTask, setActiveTimerTask] = useState<string | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(15 * 60);

  // Timer simulation
  React.useEffect(() => {
    let interval: any;
    if (activeTimerTask && timerSeconds > 0) {
      interval = setInterval(() => {
        setTimerSeconds(s => s - 1);
      }, 1000);
    } else if (timerSeconds === 0 && activeTimerTask) {
      onUpdateStatus(activeTimerTask, 'RESCUED');
      setActiveTimerTask(null);
      alert("🎉 15-Minute Crisis Sprint Complete! Deliverable marked as Rescued.");
    }
    return () => clearInterval(interval);
  }, [activeTimerTask, timerSeconds]);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    onAddTask({
      title: newTitle,
      category: newCategory,
      dueDate: newDue,
      dueTimestamp: Date.now() + 3600 * 1000 * 2,
      estimatedMinutes: Number(newMins) || 30,
      aiPriority: 'PANIC',
      aiRecommendation: 'New crisis task detected. Trigger Agentic Panic Triage or click Auto-Draft to generate starter output.'
    });
    setNewTitle('');
    setShowAddForm(false);
  };

  const filteredTasks = tasks.filter(task => {
    if (filter === 'ALL') return task.status !== 'COMPLETED';
    if (filter === 'RESCUED') return task.status === 'RESCUED' || task.status === 'COMPLETED';
    return task.aiPriority === filter && task.status !== 'COMPLETED';
  });

  const getPriorityColor = (priority?: PriorityLevel) => {
    switch (priority) {
      case 'PANIC': return 'bg-rose-500/10 text-rose-400 border-rose-500/30 ring-rose-500/20';
      case 'HIGH': return 'bg-amber-500/10 text-amber-400 border-amber-500/30 ring-amber-500/20';
      case 'MEDIUM': return 'bg-blue-500/10 text-blue-400 border-blue-500/30 ring-blue-500/20';
      case 'LOW': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 ring-emerald-500/20';
      default: return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getCategoryBadge = (cat: Task['category']) => {
    const cols: Record<Task['category'], string> = {
      Work: 'bg-indigo-950 text-indigo-300 border-indigo-800/60',
      Academic: 'bg-purple-950 text-purple-300 border-purple-800/60',
      Financial: 'bg-emerald-950 text-emerald-300 border-emerald-800/60',
      Personal: 'bg-cyan-950 text-cyan-300 border-cyan-800/60'
    };
    return cols[cat] || 'bg-slate-800 text-slate-300';
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Active Sprint Floating Banner if running */}
      {activeTimerTask && (
        <div className="bg-gradient-to-r from-amber-600 to-rose-600 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border-2 border-amber-300 sticky top-20 z-30 animate-pulse">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-slate-900 rounded-xl font-mono text-xl font-black text-amber-300">
              {Math.floor(timerSeconds / 60)}:{String(timerSeconds % 60).padStart(2, '0')}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-200">⚡ 15-Minute Focus Sprint Running</p>
              <p className="text-sm font-semibold truncate max-w-xs md:max-w-md">
                {tasks.find(t => t.id === activeTimerTask)?.title}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                onUpdateStatus(activeTimerTask, 'RESCUED');
                setActiveTimerTask(null);
              }}
              className="px-3 py-1.5 bg-white text-slate-900 font-bold rounded-lg text-xs hover:bg-slate-100 shadow"
            >
              ✅ Finish Early
            </button>
            <button
              onClick={() => setActiveTimerTask(null)}
              className="px-2.5 py-1.5 bg-black/30 hover:bg-black/40 text-white text-xs rounded-lg font-medium"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Hero Executive Triage Briefing */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-gradient-to-br from-slate-900 via-slate-900 to-slate-850 border border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/5 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-bold">
                <ShieldAlert className="w-3.5 h-3.5 animate-bounce" />
                <span>AI CRISIS PROTOCOL ENGAGED</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                Don't Panic. Let AI Do The Heavy Lifting.
              </h2>
              <p className="text-sm text-slate-300 leading-relaxed max-w-2xl font-normal">
                {triageSummary || "ChronoRescue analyzes your impending deadlines, drafts executive talking points, generates apology/extension emails, and creates 15-minute action sprints so you never fail a deliverable."}
              </p>
            </div>
          </div>

          {/* Proactive Schedule Hacks */}
          <div className="mt-6 pt-6 border-t border-slate-800/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 mb-3 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" /> Autonomous Schedule Rescue Hacks
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {(scheduleHacks.length > 0 ? scheduleHacks : [
                "💡 Hack 1: Use drafted 12-hour extension email for CS304 lab report",
                "💡 Hack 2: Auto-generate 5 bullet slides for VP Q2 Revenue check-in"
              ]).map((hack, idx) => (
                <div key={idx} className="bg-slate-950/50 border border-slate-800 p-3 rounded-xl text-xs text-slate-300 flex items-start gap-2.5">
                  <span className="text-amber-400 font-bold mt-0.5">•</span>
                  <span>{hack}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Urgency Gauge & Stats Card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative">
          <div>
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Deadline Stress Index</h3>
            <div className="mt-4 flex items-baseline justify-between">
              <span className="text-5xl font-black font-mono tracking-tighter text-rose-400">{urgencyScore}%</span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30">
                CRITICAL ZONE
              </span>
            </div>
            <div className="w-full bg-slate-800 h-2.5 rounded-full mt-4 overflow-hidden p-0.5 border border-slate-700">
              <div className="bg-gradient-to-r from-amber-500 to-rose-500 h-full rounded-full transition-all duration-1000" style={{ width: `${urgencyScore}%` }} />
            </div>
            <p className="text-xs text-slate-400 mt-3">
              Action Required: 2 items need instant AI generation within the next 60 minutes.
            </p>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 flex items-center justify-between">
            <span className="text-xs text-slate-400">Total Crisis Tasks: <strong className="text-white">{tasks.length}</strong></span>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl flex items-center gap-1 transition-all shadow-md shadow-indigo-600/20"
            >
              <Plus className="w-3.5 h-3.5" /> Quick Add Task
            </button>
          </div>
        </div>
      </div>

      {/* Quick Add Crisis Task Modal / Expansion */}
      {showAddForm && (
        <form onSubmit={handleCreateTask} className="bg-slate-900 border-2 border-indigo-500/40 rounded-2xl p-6 shadow-2xl animate-fade-in space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" /> Log Impending Crisis Task
            </h3>
            <button type="button" onClick={() => setShowAddForm(false)} className="text-xs text-slate-400 hover:text-white">✕ Close</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2 space-y-1">
              <label className="text-xs font-semibold text-slate-300">Deliverable / Task Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="e.g. Executive Summary for Client due at 3pm"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Category</label>
              <select
                value={newCategory}
                onChange={e => setNewCategory(e.target.value as any)}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              >
                <option value="Work">Work</option>
                <option value="Academic">Academic</option>
                <option value="Financial">Financial</option>
                <option value="Personal">Personal</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-300">Due Window</label>
              <input
                type="text"
                value={newDue}
                onChange={e => setNewDue(e.target.value)}
                placeholder="In 45 mins"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button type="button" onClick={() => setShowAddForm(false)} className="px-4 py-2 text-xs text-slate-400 hover:text-white">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-lg text-xs shadow-lg shadow-rose-600/30">
              🚨 Log Crisis & Request AI Aid
            </button>
          </div>
        </form>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center justify-between flex-wrap gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {(['ALL', 'PANIC', 'HIGH', 'MEDIUM', 'LOW', 'RESCUED'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl)}
              className={`px-4 py-1.5 rounded-xl text-xs font-bold tracking-wide transition-all border ${
                filter === lvl
                  ? 'bg-slate-100 text-slate-900 border-white shadow-md'
                  : 'bg-slate-900 text-slate-400 border-slate-800 hover:bg-slate-850 hover:text-slate-200'
              }`}
            >
              {lvl === 'ALL' ? '⚡ All Impending' : lvl === 'RESCUED' ? '✅ Rescued/Done' : `🚨 ${lvl}`}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 font-medium">Showing {filteredTasks.length} deliverables</span>
      </div>

      {/* Tasks Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTasks.length === 0 ? (
          <div className="col-span-full bg-slate-900/50 border border-slate-800/80 rounded-3xl p-12 text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-lg font-bold text-white">No active tasks in this urgency tier!</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              You are safe. Switch filters to check other deadlines or log a new assignment.
            </p>
          </div>
        ) : (
          filteredTasks.map((task) => {
            const isRescued = task.status === 'RESCUED' || task.status === 'COMPLETED';
            return (
              <div
                key={task.id}
                className={`group rounded-3xl border p-6 sm:p-7 transition-all duration-300 relative flex flex-col justify-between shadow-xl ${
                  isRescued
                    ? 'bg-slate-950/40 border-emerald-500/30 opacity-75'
                    : 'bg-slate-900 hover:bg-slate-850 border-slate-800 hover:border-slate-700 hover:-translate-y-1'
                }`}
              >
                <div>
                  {/* Top card metadata */}
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-black tracking-wider border ${getPriorityColor(task.aiPriority)}`}>
                        {task.aiPriority || 'HIGH'}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${getCategoryBadge(task.category)}`}>
                        {task.category}
                      </span>
                    </div>

                    <span className="text-xs font-mono font-medium text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2.5 py-1 rounded-lg border border-amber-500/20">
                      <Clock className="w-3.5 h-3.5" />
                      {task.dueDate}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className={`text-lg sm:text-xl font-bold tracking-tight mb-3 ${isRescued ? 'line-through text-slate-400' : 'text-white group-hover:text-rose-300 transition-colors'}`}>
                    {task.title}
                  </h3>

                  {/* AI Recommendation Box */}
                  {task.aiRecommendation && !isRescued && (
                    <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 mb-4 text-xs text-slate-300 space-y-2">
                      <div className="flex items-center gap-1.5 text-indigo-400 font-bold text-[11px] uppercase tracking-wider">
                        <Sparkles className="w-3.5 h-3.5" /> AI Triage Advice
                      </div>
                      <p className="leading-relaxed">{task.aiRecommendation}</p>
                    </div>
                  )}

                  {task.notes && (
                    <p className="text-xs text-slate-400 line-clamp-2 mb-4 font-normal">
                      📝 {task.notes}
                    </p>
                  )}
                </div>

                {/* Bottom Action Footer */}
                <div className="pt-4 border-t border-slate-800/80 flex items-center justify-between gap-2 flex-wrap mt-2">
                  {!isRescued ? (
                    <>
                      <button
                        onClick={() => onSelectTaskForStudio(task, task.recommendedActionType || 'EXECUTIVE_OUTLINE')}
                        className="flex-1 min-w-[140px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 hover:from-rose-500 hover:to-amber-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-600/20 transition-all hover:scale-[1.02] active:scale-95"
                      >
                        <Sparkles className="w-4 h-4 text-amber-200 fill-amber-200" />
                        <span>⚡ Auto-Draft Deliverable</span>
                      </button>

                      <button
                        onClick={() => {
                          setActiveTimerTask(task.id);
                          setTimerSeconds(task.estimatedMinutes > 15 ? 15 * 60 : task.estimatedMinutes * 60);
                          onUpdateStatus(task.id, 'IN_PROGRESS');
                        }}
                        className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center gap-1.5 transition-all"
                        title="Start 15-Minute Crisis Focus Sprint"
                      >
                        <Play className="w-3.5 h-3.5 fill-amber-300" />
                        <span>15m Sprint</span>
                      </button>

                      <button
                        onClick={() => onUpdateStatus(task.id, 'RESCUED')}
                        className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-emerald-600 hover:text-white text-slate-400 font-semibold text-xs transition-all"
                        title="Mark Rescued"
                      >
                        ✅
                      </button>
                    </>
                  ) : (
                    <div className="w-full flex items-center justify-between text-xs text-emerald-400 font-bold">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Deliverable Rescued & Completed
                      </span>
                      <button
                        onClick={() => onUpdateStatus(task.id, 'PENDING')}
                        className="text-[11px] text-slate-500 hover:text-slate-300 underline font-normal"
                      >
                        Reopen
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
