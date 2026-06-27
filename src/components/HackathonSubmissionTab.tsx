import React, { useState } from 'react';
import { FileText, Copy, Check, Sparkles, Download, ExternalLink, ShieldCheck, Zap, Award, CheckCircle2 } from 'lucide-react';
import { Task } from '../types';

interface HackathonSubmissionTabProps {
  tasks: Task[];
}

export function HackathonSubmissionTab({ tasks }: HackathonSubmissionTabProps) {
  const [copied, setCopied] = useState(false);
  const [docMarkdown, setDocMarkdown] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const defaultTemplate = `# Hackathon Project Submission Document
**Competition**: Vibe2Ship Hackathon (Organized by BlockseBlock & Google Cloud)  
**Problem Statement Selected**: Problem Statement 1 - The Last-Minute Life Saver  
**Project Title**: ⚡ ChronoRescue AI (Last-Minute Life Saver AI)  
**Live Deployable Cloud Run URL**: ${window.location.origin}  

---

## 1. Problem Statement & Background
Students, professionals, and entrepreneurs frequently miss high-stakes deadlines, assignments, meetings, bill payments, and interviews. Traditional productivity apps rely on passive reminders (push notifications) that are trivially swiped away and do zero work to help the user complete the task.

## 2. Solution Overview
**ChronoRescue AI** moves beyond reminders to become an **autonomous agentic companion** that literally executes the deliverables before deadlines collide. Built on **Google Cloud Run** and powered by the **@google/genai TypeScript SDK**, ChronoRescue integrates:
1. **Agentic Panic Triage (Gemini 2.5 Flash)**: Sorts overdue deliverables into psychological urgency tiers (Panic 🚨, High ⚡, Calm 🌿) and outputs proactive schedule hacks.
2. **Autonomous Deliverable Studio**: 1-click generator that writes complete 5-slide executive scripts, 12-hour grace period extension request emails, and exam study cheat sheets.
3. **Google Search Grounding**: Dynamically verifies live real-world information and formatting conventions.
4. **Voice Crisis Briefing Engine**: Spoken 45-second emergency triage protocols designed for cognitive clarity.
5. **Smart Calendar & Conflict Resolver**: Simulates time-block reallocation and launches protected 15-minute focus sprints.

## 3. Key Features
* **1-Click Agentic Triage**: Reallocates calendar conflicts and assigns AI recovery vectors.
* **Deliverable Auto-Drafting**: Completely bypasses writer's block and procrastination freeze.
* **Anti-Procrastination Habit Shield**: Tracks streak momentum to prevent future deadline emergencies.
* **24/7 AI Crisis Coach Chat**: Empathetic cognitive behavioral momentum coach.

## 4. Google Technologies Utilized
* **Google Cloud Run**: Server-side container deployment handling backend API proxying.
* **@google/genai TypeScript SDK**: Latest official GenAI SDK utilizing \`gemini-2.5-flash\` for lightning-fast structured JSON outputs and markdown deliverables.
* **Google Search Grounding**: Integrated via \`tools: [{ googleSearch: {} }]\`.
* **Google AI Studio Build**: Rapid agentic full-stack development.

## 5. Evaluation Matrix Alignment
* **Problem Solving & Impact (20%)**: Directly solves the chronic societal cost of missed deadlines.
* **Agentic Depth (20%)**: Demonstrates multi-step autonomous reasoning, deliverable generation, and task triage.
* **Innovation & Creativity (20%)**: Unique "Panic Triage" interface and spoken audio intervention.
* **Usage of Google Technologies (15%)**: Comprehensive implementation of Gemini 2.5 Flash & Grounding.
* **Product Experience & Design (10%)**: High-contrast Slate/Cosmic UI with distinct urgency color encoding.
* **Technical Implementation (10%)**: Full-stack Express + Vite Node.js architecture with clean ESM/CJS bundling.
* **Completeness & Usability (5%)**: Pre-loaded mock crisis data ready for instant 1-click evaluation.
`;

  React.useEffect(() => {
    setDocMarkdown(defaultTemplate);
  }, []);

  const handleGenerateCustom = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch('/api/generate-submission', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ appState: { tasksCount: tasks.length, deliverablesCount: 5 } })
      });
      const data = await res.json();
      if (data.success) {
        setDocMarkdown(data.documentMarkdown);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(docMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    const blob = new Blob([docMarkdown], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Vibe2Ship_Submission_ChronoRescue.md`;
    a.click();
  };

  return (
    <div className="space-y-8 pb-16 max-w-5xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 border-2 border-purple-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/20 text-purple-300 text-xs font-bold border border-purple-500/30">
              <Award className="w-4 h-4 text-amber-300" />
              <span>OFFICIAL HACKATHON EXPORT READY</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">
              Vibe2Ship Submission Document
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl">
              Per BlockseBlock guidelines, copy this exact project description into your submission Google Doc. It outlines all Google Cloud & Gemini tech utilized!
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <button
              onClick={handleGenerateCustom}
              disabled={isGenerating}
              className="px-4 py-3 bg-slate-800 hover:bg-slate-700 text-purple-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-purple-500/30 shadow transition-all"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Tailoring with Gemini...' : '🤖 Refresh AI Narrative'}</span>
            </button>

            <button
              onClick={handleCopy}
              className="px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/30 transition-all hover:scale-105"
            >
              {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? '✅ COPIED TO CLIPBOARD' : '📋 COPY FOR GOOGLE DOC'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Submission Platform Instructions Reminder */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-xs space-y-1">
          <span className="text-amber-400 font-bold">Step 1 • BlockseBlock Platform</span>
          <p className="text-slate-300">Go to blockseblock.com/dashboard, click Create Project, and select <strong>Problem Statement 1</strong>.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-xs space-y-1">
          <span className="text-rose-400 font-bold">Step 2 • Paste Live Cloud Link</span>
          <p className="text-slate-300">Copy your active Google Cloud Run URL from the browser address bar into the Deployed Application Link field.</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-xs space-y-1">
          <span className="text-indigo-400 font-bold">Step 3 • Paste Google Doc Link</span>
          <p className="text-slate-300">Create a Google Doc, paste the markdown below, set share permissions to 'Anyone with link', and submit!</p>
        </div>
      </div>

      {/* Markdown Document Preview Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <span className="text-xs font-mono font-bold text-slate-400 flex items-center gap-2">
            <FileText className="w-4 h-4 text-indigo-400" /> Vibe2Ship_Project_Description.md
          </span>
          <button
            onClick={handleDownload}
            className="text-xs text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 underline"
          >
            <Download className="w-3.5 h-3.5" /> Download File
          </button>
        </div>

        <pre className="bg-slate-950 border border-slate-800 p-6 rounded-2xl font-mono text-xs sm:text-sm text-slate-200 whitespace-pre-wrap overflow-y-auto max-h-[550px] select-all leading-relaxed">
          {docMarkdown}
        </pre>
      </div>
    </div>
  );
}
