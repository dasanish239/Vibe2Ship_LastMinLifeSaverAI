import React, { useState, useEffect } from 'react';
import { Mic, Volume2, Play, Square, Sparkles, X, RefreshCw, Zap } from 'lucide-react';
import { Task } from '../types';

interface VoiceBriefingModalProps {
  isOpen: boolean;
  onClose: () => void;
  tasks: Task[];
}

export function VoiceBriefingModal({ isOpen, onClose, tasks }: VoiceBriefingModalProps) {
  const [script, setScript] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (isOpen) {
      generateBriefing();
    } else {
      stopSpeech();
    }
  }, [isOpen]);

  const generateBriefing = async () => {
    setIsLoading(true);
    setScript('');
    try {
      const res = await fetch('/api/voice-briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: tasks.slice(0, 4),
          userName: 'Hackathon Participant'
        })
      });
      const data = await res.json();
      if (data.success) {
        setScript(data.script);
        // Auto play speech after 500ms
        setTimeout(() => speakText(data.script), 600);
      } else {
        setScript("Attention: You have 2 critical deadlines approaching. Execute your top priority slide script immediately, and delegate financial approvals.");
      }
    } catch (err) {
      setScript("Attention: Chrono crisis protocol active. Focus on your immediate deliverable first.");
    } finally {
      setIsLoading(false);
    }
  };

  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      alert("Text-to-speech is not supported in this browser.");
      return;
    }
    stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.05; // Slightly urgent, confident pace
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  };

  const stopSpeech = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
      <div className="bg-slate-900 border-2 border-indigo-500 rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl relative space-y-6">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 text-slate-400 hover:text-white p-2"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-rose-600 flex items-center justify-center shadow-lg ${isPlaying ? 'animate-pulse ring-4 ring-indigo-400/30' : ''}`}>
            <Volume2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="text-[10px] font-black tracking-widest uppercase text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded">
              Cognitive Intervention
            </span>
            <h3 className="text-xl font-black text-white">Voice Crisis Briefing</h3>
          </div>
        </div>

        {/* Script Display */}
        <div className="bg-slate-950 border border-slate-800 rounded-2xl p-5 min-h-[140px] flex items-center justify-center text-center">
          {isLoading ? (
            <div className="flex items-center gap-2 text-xs text-slate-400 animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-rose-500" />
              <span>Synthesizing high-clarity triage protocol...</span>
            </div>
          ) : (
            <p className="text-sm font-medium text-slate-200 leading-relaxed italic select-text">
              "{script}"
            </p>
          )}
        </div>

        {/* Audio Wave Sim */}
        {isPlaying && (
          <div className="flex items-center justify-center gap-1.5 h-8">
            {[40, 75, 100, 60, 30, 90, 50, 80, 100, 40, 70, 95].map((h, idx) => (
              <span
                key={idx}
                className="w-1.5 bg-gradient-to-t from-indigo-500 to-rose-400 rounded-full animate-pulse"
                style={{ height: `${h}%`, animationDelay: `${idx * 100}ms` }}
              />
            ))}
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800">
          <button
            onClick={generateBriefing}
            disabled={isLoading}
            className="text-xs text-slate-400 hover:text-white flex items-center gap-1.5 font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Re-Generate</span>
          </button>

          <div className="flex items-center gap-2">
            {isPlaying ? (
              <button
                onClick={stopSpeech}
                className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-rose-600/30 transition-all"
              >
                <Square className="w-3.5 h-3.5 fill-white" /> Stop Audio
              </button>
            ) : (
              <button
                onClick={() => speakText(script)}
                disabled={!script || isLoading}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
              >
                <Play className="w-3.5 h-3.5 fill-white" /> Play Voice
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
