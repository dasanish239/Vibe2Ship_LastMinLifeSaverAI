import { Calendar as CalendarIcon, Clock, Zap, CheckCircle2, AlertCircle, ArrowRight, RefreshCw, Layers } from 'lucide-react';
import { Task } from '../types';

interface ScheduleSimulatorProps {
  tasks: Task[];
  onStartSprint: (taskId: string) => void;
}

export function ScheduleSimulator({ tasks, onStartSprint }: ScheduleSimulatorProps) {
  const timeBlocks = [
    { time: '09:00 AM', label: 'Morning Deep Work Window', status: 'COMPLETED', color: 'border-emerald-500/40 bg-emerald-950/10 text-emerald-400' },
    { time: '11:00 AM', label: 'VP Revenue Check-in Prep', status: 'CRITICAL_NOW', color: 'border-rose-500 bg-rose-950/30 text-rose-300 ring-2 ring-rose-500/20 animate-pulse' },
    { time: '01:00 PM', label: 'CS304 Distributed Systems Report Writing', status: 'REALLOCATED', color: 'border-amber-500/40 bg-amber-950/20 text-amber-300' },
    { time: '03:00 PM', label: 'Finance Ticket Approval & AWS Bill', status: 'SCHEDULED', color: 'border-indigo-500/40 bg-indigo-950/20 text-indigo-300' },
    { time: '05:00 PM', label: 'Angel Investor Email Draft Review', status: 'SCHEDULED', color: 'border-slate-700 bg-slate-900 text-slate-400' }
  ];

  return (
    <div className="space-y-8 pb-16">
      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase tracking-wider">
            <CalendarIcon className="w-4 h-4" /> Smart Calendar & Time-Block Simulator
          </div>
          <h2 className="text-2xl font-black text-white">Autonomous Conflict Resolution</h2>
          <p className="text-xs text-slate-400 max-w-xl">
            When deadlines collide, ChronoRescue auto-reallocates low-priority meetings and reserves protected 45-minute deep work buffers.
          </p>
        </div>

        <div className="bg-slate-950 px-4 py-3 rounded-2xl border border-slate-800 flex items-center gap-4 text-xs">
          <div className="text-center px-2">
            <span className="block text-slate-500 font-bold">Rescued Hours</span>
            <span className="text-xl font-black text-emerald-400">+4.5h</span>
          </div>
          <div className="h-8 w-px bg-slate-800" />
          <div className="text-center px-2">
            <span className="block text-slate-500 font-bold">Protected Focus</span>
            <span className="text-xl font-black text-indigo-400">85%</span>
          </div>
        </div>
      </div>

      {/* AI Schedule Optimizer Recommendation */}
      <div className="bg-gradient-to-r from-amber-950/40 via-rose-950/30 to-indigo-950/40 border border-amber-500/30 rounded-2xl p-6 shadow-xl flex items-start gap-4">
        <Zap className="w-6 h-6 text-amber-400 shrink-0 mt-0.5 animate-bounce" />
        <div className="space-y-2">
          <h3 className="text-sm font-black text-amber-200">🤖 AI Schedule Intervention Triggered</h3>
          <p className="text-xs text-slate-300 leading-relaxed">
            Detected 3 overlapping deliverables between 11 AM and 3 PM. ChronoRescue automatically shifted your <strong>1:00 PM Sync</strong> to tomorrow morning and inserted a <strong>15-minute emergency focus sprint</strong> for the Q2 Revenue Deck.
          </p>
        </div>
      </div>

      {/* Timeline Grid */}
      <div className="relative border-l-2 border-slate-800 ml-4 sm:ml-8 space-y-8 pl-6 sm:pl-8 pt-2">
        {timeBlocks.map((block, idx) => (
          <div key={idx} className="relative group">
            {/* Timeline Dot */}
            <div className={`absolute -left-[31px] sm:-left-[39px] top-3 w-4 h-4 rounded-full border-4 border-slate-950 ${
              block.status === 'CRITICAL_NOW' ? 'bg-rose-500 animate-ping' :
              block.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-slate-700'
            }`} />

            <div className={`rounded-2xl border p-5 sm:p-6 transition-all ${block.color} shadow-lg`}>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="text-xs font-mono font-bold opacity-80 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {block.time}
                  </span>
                  <h4 className="text-base sm:text-lg font-bold text-white tracking-tight">{block.label}</h4>
                </div>

                <div className="flex items-center gap-3">
                  {block.status === 'CRITICAL_NOW' && (
                    <button
                      onClick={() => tasks[0] && onStartSprint(tasks[0].id)}
                      className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-lg shadow-rose-600/30 transition-all hover:scale-105"
                    >
                      ⚡ Execute 15m Sprint
                    </button>
                  )}
                  <span className="text-[10px] font-black tracking-widest uppercase px-2.5 py-1 rounded bg-black/40 border border-white/10">
                    {block.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
