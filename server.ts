import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Google Gen AI SDK lazily
function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not set");
  }
  return new GoogleGenAI({ apiKey });
}

// 1. Intelligent Triage Endpoint
app.post('/api/triage', async (req, res) => {
  try {
    const { tasks, userContext } = req.body;
    const ai = getAIClient();

    const prompt = `You are ChronoRescue AI, an elite autonomous productivity crisis agent designed for the "Vibe2Ship Hackathon: Problem Statement 1 - The Last-Minute Life Saver".
    
User Context: ${userContext || "Student & Tech Professional balancing high-stakes deliverables"}

Here are the user's current tasks and deadlines:
${JSON.stringify(tasks, null, 2)}

Analyze these tasks and return a structured JSON response with intelligent triage and autonomous action plans. Do NOT return markdown code blocks outside the JSON if possible, just raw JSON matching this schema:
{
  "summary": "High-energy 2-sentence executive summary of the crisis situation and reassurance.",
  "urgencyScore": 85,
  "triagedTasks": [
    {
      "id": "original task id",
      "aiPriority": "PANIC" | "HIGH" | "MEDIUM" | "LOW",
      "rescueActionType": "AUTO_DRAFT_EMAIL" | "EXECUTIVE_OUTLINE" | "EXTENSION_REQUEST" | "DELEGATE" | "SPRINT_15M",
      "aiRecommendation": "1 sentence specific action advice",
      "estimatedMinutesNeeded": 30,
      "delegateOrCut": false
    }
  ],
  "proactiveScheduleHacks": [
    "Hack 1: Combine investor update with sales metric pull",
    "Hack 2: Request 12-hour grace period on CS101 report"
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const responseText = response.text || "{}";
    const data = JSON.parse(responseText);
    res.json({ success: true, triage: data });
  } catch (error: any) {
    console.error("Error in /api/triage:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to execute AI Triage" });
  }
});

// 2. Autonomous Deliverable Generator (Agentic Execution)
app.post('/api/rescue-deliverable', async (req, res) => {
  try {
    const { taskTitle, taskDescription, deliverableType, recipient, tone, enableSearch } = req.body;
    const ai = getAIClient();

    const prompt = `You are ChronoRescue AI Agent. Your job is to literally DO THE WORK for the user to save them from missing their deadline.

Task Title: ${taskTitle}
Description: ${taskDescription}
Requested Deliverable Type: ${deliverableType} (e.g. Extension Request Email, Presentation Slide Outline, Code Snippet, Apology & Action Plan, Summary Cheat Sheet)
Target Recipient: ${recipient || 'Manager / Professor / Client'}
Tone: ${tone || 'Professional, urgent yet calm, respectful'}

Draft the COMPLETE, ready-to-send or ready-to-present deliverable in clean Markdown.
If it is an email, include Subject line and Body.
If it is a slide outline, include Slide 1 to 5 titles and talking points.
If it is a report/assignment outline, include comprehensive structured points.

Also provide a "Pro-Tip" at the bottom on how the user can deliver this in under 5 minutes.`;

    const config: any = {};
    if (enableSearch) {
      config.tools = [{ googleSearch: {} }];
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config
    });

    res.json({
      success: true,
      deliverable: response.text,
      groundingMetadata: response.candidates?.[0]?.groundingMetadata
    });
  } catch (error: any) {
    console.error("Error in /api/rescue-deliverable:", error);
    res.status(500).json({ success: false, error: error.message || "Failed to generate deliverable" });
  }
});

// 3. AI Crisis Coach Chat
app.post('/api/chat', async (req, res) => {
  try {
    const { history, message, activeTasksCount } = req.body;
    const ai = getAIClient();

    const formattedHistory = (history || []).map((h: any) => ({
      role: h.role === 'user' ? 'user' : 'model',
      parts: [{ text: h.text }]
    }));

    const systemInstruction = `You are 'Chrono', the AI Life Saver companion. 
The user currently has ${activeTasksCount || 4} active/overdue tasks.
Keep your answers empathetic, hyper-actionable, concise (under 150 words), and focused on psychological momentum and rapid execution. Never lecture the user for procrastinating. Offer instant templates or shortcuts.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        ...formattedHistory,
        { role: 'user', parts: [{ text: message }] }
      ],
      config: {
        systemInstruction
      }
    });

    res.json({ success: true, reply: response.text });
  } catch (error: any) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 4. Voice Triage Briefing Generator
app.post('/api/voice-briefing', async (req, res) => {
  try {
    const { tasks, userName } = req.body;
    const ai = getAIClient();

    const prompt = `Write a punchy, 45-second high-clarity voice briefing script for ${userName || 'the user'} who is facing urgent deadlines.
List the #1 thing they must do right now, the #2 thing to delegate/automate, and an encouraging closing sentence.
Write it strictly as spoken words (no markdown headers, no bullet symbols), ready for text-to-speech synthesis.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    res.json({ success: true, script: response.text });
  } catch (error: any) {
    console.error("Error in /api/voice-briefing:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 5. Hackathon Submission Report Generator
app.post('/api/generate-submission', async (req, res) => {
  try {
    const { appState } = req.body;
    const ai = getAIClient();

    const prompt = `Generate a formal Google Docs Hackathon Project Submission Document for the Vibe2Ship Hackathon (Organized by BlockseBlock & Google Cloud).

Hackathon Details:
- Problem Statement Selected: Problem Statement 1 - The Last-Minute Life Saver
- Project Name: ChronoRescue AI (Last-Minute Life Saver AI)
- Live Deployable URL: ${process.env.APP_URL || "https://ais-pre-gtj6q75tz33oyozhpfk6s5-1068722513181.asia-southeast1.run.app"}
- Built Using: Google AI Studio, @google/genai TypeScript SDK, Gemini 2.5 Flash, Google Search Grounding, Express, React, Tailwind CSS.

Current App State Snapshot:
Tasks Handled: ${appState?.tasksCount || 6}
Deliverables Generated: ${appState?.deliverablesCount || 3}

Format the response in clean, beautiful Markdown that the participant can easily copy and paste into their submission Google Doc. Include:
1. Title & Team Overview
2. Problem Statement Selected & Background
3. Solution Overview & Agentic Architecture
4. Key Features Demonstrated (Intelligent Triage, Autonomous Deliverable Drafting, Voice Crisis Briefing, Calendar Simulation)
5. Google Technologies Utilized (@google/genai SDK, Gemini 2.5 Flash, Search Grounding, Cloud Run hosting)
6. Evaluation Matrix Alignment (Problem Solving 20%, Agentic Depth 20%, Innovation 20%, Google Tech 15%, Design 10%, Tech 10%, Completeness 5%)`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt
    });

    res.json({ success: true, documentMarkdown: response.text });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// Vite Middleware & Static Production Setup
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`⚡ ChronoRescue Server running on port ${PORT}`);
  });
}

startServer();
