import { Task, Habit } from '../types';

const now = Date.now();
const hour = 3600 * 1000;

export const INITIAL_TASKS: Task[] = [
  {
    id: 'task-1',
    title: 'Q2 Revenue & Growth Deck for VP Meeting',
    category: 'Work',
    dueDate: 'Due in 1 hour (Urgent)',
    dueTimestamp: now + hour * 1,
    estimatedMinutes: 60,
    status: 'PENDING',
    aiPriority: 'PANIC',
    aiRecommendation: 'Generate 5-slide executive talking script immediately instead of building graphics from scratch.',
    recommendedActionType: 'EXECUTIVE_OUTLINE',
    notes: 'Need revenue breakdown, churn metrics, and next quarter projections.'
  },
  {
    id: 'task-2',
    title: 'CS304 Distributed Systems Lab Report',
    category: 'Academic',
    dueDate: 'Overdue by 30 mins',
    dueTimestamp: now - hour * 0.5,
    estimatedMinutes: 45,
    status: 'PENDING',
    aiPriority: 'PANIC',
    aiRecommendation: 'Send drafted 12-hour extension request email to Prof. Miller citing AWS sandbox downtime.',
    recommendedActionType: 'EXTENSION_REQUEST',
    notes: 'Need to attach Raft consensus algorithm simulation graphs.'
  },
  {
    id: 'task-3',
    title: 'Pay AWS Cloud Production Invoice ($420)',
    category: 'Financial',
    dueDate: 'Due Today 5:00 PM',
    dueTimestamp: now + hour * 4,
    estimatedMinutes: 10,
    status: 'PENDING',
    aiPriority: 'HIGH',
    aiRecommendation: 'Execute 1-click payment or auto-draft finance team approval ticket.',
    recommendedActionType: 'ACTION_PLAN',
    notes: 'Credit card on file expired last week.'
  },
  {
    id: 'task-4',
    title: 'Prep for Senior Frontend Engineer Technical Interview',
    category: 'Work',
    dueDate: 'Tomorrow 10:00 AM',
    dueTimestamp: now + hour * 18,
    estimatedMinutes: 120,
    status: 'PENDING',
    aiPriority: 'HIGH',
    aiRecommendation: 'Generate a 1-page React 19 & System Design quick-reference cheat sheet.',
    recommendedActionType: 'STUDY_CHEAT_SHEET',
    notes: 'Focus on WebSockets, concurrent rendering, and performance optimization.'
  },
  {
    id: 'task-5',
    title: 'Reply to Angel Investor Due Diligence Questions',
    category: 'Financial',
    dueDate: 'In 6 hours',
    dueTimestamp: now + hour * 6,
    estimatedMinutes: 40,
    status: 'PENDING',
    aiPriority: 'MEDIUM',
    aiRecommendation: 'Draft polished email summarizing CAC/LTV ratio and runway extension.',
    recommendedActionType: 'APOLOGY_EMAIL',
    notes: 'They asked about competitor moat.'
  },
  {
    id: 'task-6',
    title: 'Renew Gym Membership & Submit Medical Form',
    category: 'Personal',
    dueDate: 'In 3 Days',
    dueTimestamp: now + hour * 72,
    estimatedMinutes: 15,
    status: 'PENDING',
    aiPriority: 'LOW',
    aiRecommendation: 'Batch this on Friday afternoon during low-energy window.',
    recommendedActionType: 'ACTION_PLAN',
    notes: 'Need doctor signature on PDF.'
  }
];

export const INITIAL_HABITS: Habit[] = [
  {
    id: 'habit-1',
    title: 'Daily Evening Next-Day Time-Blocking',
    category: 'Productivity',
    streakDays: 14,
    completedToday: false,
    aiTip: 'Blocks procrastination before it starts. Doing this takes 3 mins and saves 45 mins tomorrow.'
  },
  {
    id: 'habit-2',
    title: 'Zero Inbox & Slack Clear at 4:30 PM',
    category: 'Work',
    streakDays: 8,
    completedToday: true,
    aiTip: 'Prevents last-minute emergency panic messages at 11 PM.'
  },
  {
    id: 'habit-3',
    title: '15-Minute Morning Brain Dump',
    category: 'Mental Clarity',
    streakDays: 21,
    completedToday: true,
    aiTip: 'Reduces cortisol levels and clarifies top 3 non-negotiable deliverables.'
  },
  {
    id: 'habit-4',
    title: 'No Social Media Before First Deep Work Block',
    category: 'Focus',
    streakDays: 5,
    completedToday: false,
    aiTip: 'Preserves peak dopamine for complex problem solving.'
  }
];
