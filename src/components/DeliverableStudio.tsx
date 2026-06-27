import React, { useState, useEffect } from 'react';
import { Sparkles, Copy, Check, Download, Search, RefreshCw, Send, ArrowRight, Zap, Globe, FileCheck } from 'lucide-react';
import { Task, DeliverableType } from '../types';

interface DeliverableStudioProps {
  tasks: Task[];
  initialSelectedTask?: Task | null;
  initialDeliverableType?: DeliverableType;
}

export function DeliverableStudio({
  tasks,
  initialSelectedTask,
  initialDeliverableType = 'EXECUTIVE_OUTLINE'
}: DeliverableStudioProps) {
  const [selectedTaskId, setSelectedTaskId] = useState<string>(initialSelectedTask?.id || tasks[0]?.id || '');
  const [customTitle, setCustomTitle] = useState('');
  const [customDesc, setCustomDesc] = useState('');
  const [deliverableType, setDeliverableType] = useState<DeliverableType>(initialDeliverableType);
  const [recipient, setRecipient] = useState('VP of Leadership / Professor');
  const [tone, setTone] = useState('Urgent yet composed, professional, high-clarity');
  const [enableSearch, setEnableSearch] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [groundingLinks, setGroundingLinks] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [refinePrompt, setRefinePrompt] = useState('');

  const currentTask = tasks.find(t => t.id === selectedTaskId);

  useEffect(() => {
    if (initialSelectedTask) {
      setSelectedTaskId(initialSelectedTask.id);
    }
  }, [initialSelectedTask]);

  useEffect(() => {
    if (initialDeliverableType) {
      setDeliverableType(initialDeliverableType);
    }
  }, [initialDeliverableType]);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setIsGenerating(true);
    setGeneratedContent('');
    setGroundingLinks([]);

    const titleToUse = currentTask ? currentTask.title : customTitle || 'Emergency Project Update';
    const descToUse = currentTask ? currentTask.notes || currentTask.aiRecommendation : customDesc || 'Running behind schedule';

    try {
      const res = await fetch('/api/rescue-deliverable', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskTitle: titleToUse,
          taskDescription: descToUse,
          deliverableType,
          recipient,
          tone,
          enableSearch
        })
      });

      const data = await res.json();
      if (data.success) {
        setGeneratedContent(data.deliverable);
        if (data.groundingMetadata?.webSearchQueries) {
          setGroundingLinks(data.groundingMetadata.webSearchQueries);
        }
      } else {
        setGeneratedContent(`❌ Error drafting deliverable: ${data.error}`);
      }
    } catch (err: any) {
      setGeneratedContent(`❌ Network error: ${err.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([generatedContent], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rescued_${deliverableType}.md`;
    a.click();
  };

  const deliverableOptions: { id: DeliverableType; label: string; desc: string }[] = [
    { id: 'EXECUTIVE_OUTLINE', label: '📊 Executive Slide Talking Script', desc: 'Auto-drafts 5 slide titles & bullet scripts' },
    { id: 'EXTENSION_REQUEST', label: '📧 12-Hour Grace Period Request', desc: 'Polished apology & extension email' },
    { id: 'APOLOGY_EMAIL', label: '🤝 Apology & Rapid Recovery Plan', desc: 'Diffuses client or manager anger instantly' },
    { id: 'STUDY_CHEAT_SHEET', label: '📚 1-Page Exam Cheat Sheet', desc: 'Synthesizes complex topics for overnight cramming' },
    { id: 'ACTION_PLAN', label: '⚡ 15-Minute Micro Action Step List', desc: 'Bypasses procrastination freeze' }
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-16">
      {/* Left Config Controls */}
      <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl h-fit">
        <div>
          <div className="flex items-center gap-2 text-rose-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-4 h-4" /> Agentic Deliverable Auto-Drafting
          </div>
          <h2 className="text-2xl font-black text-white">AI Deliverable Studio</h2>
          <p className="text-xs text-slate-400 mt-1">
            Pick an impending deadline. Gemini 2.5 Flash autonomously executes the actual writing or presentation outline.
          </p>
        </div>

        {/* Task Selector */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300">1. Select Target Crisis Task</label>
          <select
            value={selectedTaskId}
            onChange={e => setSelectedTaskId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-rose-500 font-medium"
          >
            <option value="">-- Or Write Custom Emergency --</option>
            {tasks.map(t => (
              <option key={t.id} value={t.id}>
                [{t.aiPriority || 'HIGH'}] {t.title}
              </option>
            ))}
          </select>
        </div>

        {/* Custom override if no task selected */}
        {!selectedTaskId && (
          <div className="space-y-3 p-4 bg-slate-950 rounded-2xl border border-slate-800 animate-fade-in">
            <input
              type="text"
              placeholder="Custom Deliverable Title..."
              value={customTitle}
              onChange={e => setCustomTitle(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
            />
            <textarea
              placeholder="What is required? (e.g. Q3 budget cuts explanation)"
              value={customDesc}
              onChange={e => setCustomDesc(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white h-20"
            />
          </div>
        )}

        {/* Deliverable Type Picker */}
        <div className="space-y-2">
          <label className="text-xs font-bold text-slate-300">2. Requested Output Format</label>
          <div className="grid grid-cols-1 gap-2">
            {deliverableOptions.map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setDeliverableType(opt.id)}
                className={`text-left p-3 rounded-xl border transition-all ${
                  deliverableType === opt.id
                    ? 'bg-rose-500/15 border-rose-500 text-white shadow-md'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-slate-200">{opt.label}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{opt.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Recipient & Tone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Target Audience</label>
            <input
              type="text"
              value={recipient}
              onChange={e => setRecipient(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-300">Tone</label>
            <input
              type="text"
              value={tone}
              onChange={e => setTone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
            />
          </div>
        </div>

        {/* Search Grounding Toggle */}
        <div className="flex items-center justify-between p-3 bg-indigo-950/40 border border-indigo-800/50 rounded-xl">
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-indigo-400" />
            <div>
              <p className="text-xs font-bold text-indigo-200">Google Search Grounding</p>
              <p className="text-[10px] text-indigo-400">Verifies live facts, dates & email etiquette</p>
            </div>
          </div>
          <input
            type="checkbox"
            checked={enableSearch}
            onChange={e => setEnableSearch(e.target.checked)}
            className="w-4 h-4 accent-indigo-500 rounded"
          />
        </div>

        <button
          onClick={() => handleGenerate()}
          disabled={isGenerating}
          className="w-full py-4 rounded-2xl bg-gradient-to-r from-rose-600 via-amber-600 to-rose-600 hover:brightness-110 text-white font-black text-sm tracking-wide shadow-xl shadow-rose-600/30 flex items-center justify-center gap-2 transition-all hover:scale-[1.01] active:scale-95"
        >
          {isGenerating ? (
            <>
              <RefreshCw className="w-5 h-5 animate-spin" />
              <span>Autonomously Drafting Deliverable...</span>
            </>
          ) : (
            <>
              <Zap className="w-5 h-5 fill-amber-300 text-amber-300" />
              <span>⚡ INSTANTLY DRAFT DELIVERABLE</span>
            </>
          )}
        </button>
      </div>

      {/* Right Generated Content Output Canvas */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl relative min-h-[500px]">
        {isGenerating ? (
          <div className="my-auto text-center space-y-4 py-20">
            <div className="w-16 h-16 rounded-full bg-rose-500/10 border-2 border-rose-500 flex items-center justify-center mx-auto animate-pulse">
              <Sparkles className="w-8 h-8 text-rose-400 animate-spin" />
            </div>
            <h3 className="text-xl font-bold text-white">Gemini 2.5 Flash is executing your deliverable...</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Structuring persuasive bullet points, calibrating formal tone, and ensuring zero fluff so you can ship immediately.
            </p>
          </div>
        ) : !generatedContent ? (
          <div className="my-auto text-center space-y-4 py-20">
            <FileCheck className="w-16 h-16 text-slate-700 mx-auto" />
            <h3 className="text-lg font-bold text-slate-400">Ready to Draft Your Deliverable</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Configure parameters on the left and click Generate. Your complete presentation outline, email draft, or study sheet will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6 flex-1 flex flex-col">
            {/* Output Header Controls */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Autonomous Draft Generated</h3>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopy}
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy Markdown'}</span>
                </button>
                <button
                  onClick={handleDownload}
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export .MD</span>
                </button>
              </div>
            </div>

            {/* Grounding Citations if any */}
            {groundingLinks.length > 0 && (
              <div className="bg-indigo-950/30 border border-indigo-800/40 p-3 rounded-xl text-xs flex items-center gap-2 text-indigo-300">
                <Search className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                <span>Grounded with Google Search queries: <strong>{groundingLinks.join(', ')}</strong></span>
              </div>
            )}

            {/* Markdown Text Display Canvas */}
            <div className="bg-slate-950 border border-slate-800/80 rounded-2xl p-6 font-mono text-xs sm:text-sm text-slate-200 whitespace-pre-wrap overflow-y-auto max-h-[450px] leading-relaxed select-text shadow-inner">
              {generatedContent}
            </div>

            {/* Quick Polish Footer */}
            <div className="pt-4 border-t border-slate-800 flex items-center gap-2 mt-auto">
              <input
                type="text"
                placeholder="Ask Gemini to refine (e.g. 'Make it shorter' or 'Add bullet on revenue cost')..."
                value={refinePrompt}
                onChange={e => setRefinePrompt(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter' && refinePrompt) {
                    setGeneratedContent(prev => prev + `\n\n*(Refining with "${refinePrompt}"...)*`);
                    setRefinePrompt('');
                    setTimeout(() => handleGenerate(), 500);
                  }
                }}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
              <button
                onClick={() => {
                  if (refinePrompt) handleGenerate();
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold text-xs rounded-xl flex items-center gap-1"
              >
                <Send className="w-3.5 h-3.5" /> Polish
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
