import React, { useState } from 'react';
import { Shield, Flame, CheckCircle2, Circle, Sparkles, Award, Zap, TrendingUp } from 'lucide-react';
import { Habit } from '../types';

interface HabitsTrackerProps {
  habits: Habit[];
  onToggleHabit: (id: string) => void;
}

export function HabitsTracker({ habits, onToggleHabit }: HabitsTrackerProps) {
  return (
    <div className="space-y-8 pb-16">
      {/* Hero Header */}
      <div className="bg-gradient-to-br from-slate-900 via-slate-900 to-indigo-950/40 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-indigo-400 text-xs font-bold uppercase tracking-wider">
            <Shield className="w-4 h-4" /> Anti-Procrastination Shield
          </div>
          <h2 className="text-2xl font-black text-white">Habits & Momentum Engine</h2>
          <p className="text-xs text-slate-400 max-w-xl">
            Crisis prevention starts 24 hours before the deadline. These micro-habits maintain dopamine homeostasis and stop the overwhelm paralysis loop.
          </p>
        </div>

        <div className="bg-slate-950 px-5 py-4 rounded-2xl border border-slate-800 flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Flame className="w-8 h-8 text-amber-500 fill-amber-500 animate-bounce" />
            <div>
              <span className="block text-[11px] text-slate-500 font-bold uppercase">Peak Streak</span>
              <span className="text-2xl font-black text-amber-400">21 Days</span>
            </div>
          </div>
        </div>
      </div>

      {/* Habits Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {habits.map((habit) => (
          <div
            key={habit.id}
            onClick={() => onToggleHabit(habit.id)}
            className={`group rounded-3xl border p-6 sm:p-7 cursor-pointer transition-all flex flex-col justify-between shadow-xl ${
              habit.completedToday
                ? 'bg-emerald-950/20 border-emerald-500/40'
                : 'bg-slate-900 hover:bg-slate-850 border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                  {habit.category}
                </span>
                <span className="text-xs font-mono font-black text-amber-400 flex items-center gap-1 bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
                  <Flame className="w-3.5 h-3.5 fill-amber-400" /> {habit.streakDays}d Streak
                </span>
              </div>

              <div className="flex items-start gap-3.5 mb-4">
                <div className="mt-0.5">
                  {habit.completedToday ? (
                    <CheckCircle2 className="w-6 h-6 text-emerald-400 fill-emerald-950" />
                  ) : (
                    <Circle className="w-6 h-6 text-slate-600 group-hover:text-slate-400" />
                  )}
                </div>
                <h3 className={`text-lg font-bold tracking-tight ${habit.completedToday ? 'text-emerald-200 line-through' : 'text-white'}`}>
                  {habit.title}
                </h3>
              </div>

              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800/80 text-xs text-slate-400 space-y-1">
                <div className="flex items-center gap-1 text-indigo-400 font-bold text-[10px] uppercase">
                  <Sparkles className="w-3 h-3" /> Momentum Science
                </div>
                <p>{habit.aiTip}</p>
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-800/80 text-[11px] font-semibold text-slate-500 flex items-center justify-between">
              <span>{habit.completedToday ? '✨ Completed Today' : 'Tap to Complete'}</span>
              <span className="text-indigo-400 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
