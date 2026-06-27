export type PriorityLevel = 'PANIC' | 'HIGH' | 'MEDIUM' | 'LOW';

export type DeliverableType = 
  | 'EXTENSION_REQUEST'
  | 'EXECUTIVE_OUTLINE'
  | 'APOLOGY_EMAIL'
  | 'STUDY_CHEAT_SHEET'
  | 'CODE_FIX_EXPLANATION'
  | 'ACTION_PLAN';

export interface Task {
  id: string;
  title: string;
  category: 'Work' | 'Academic' | 'Personal' | 'Financial';
  dueDate: string; // ISO string or relative e.g. "In 45 mins"
  dueTimestamp: number;
  estimatedMinutes: number;
  status: 'PENDING' | 'IN_PROGRESS' | 'RESCUED' | 'COMPLETED';
  aiPriority?: PriorityLevel;
  aiRecommendation?: string;
  recommendedActionType?: DeliverableType;
  deliverableDraft?: string;
  notes?: string;
}

export interface TriageResponse {
  summary: string;
  urgencyScore: number;
  triagedTasks: {
    id: string;
    aiPriority: PriorityLevel;
    rescueActionType: DeliverableType;
    aiRecommendation: string;
    estimatedMinutesNeeded: number;
    delegateOrCut: boolean;
  }[];
  proactiveScheduleHacks: string[];
}

export interface Habit {
  id: string;
  title: string;
  category: string;
  streakDays: number;
  completedToday: boolean;
  aiTip: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: string;
}

export type ActiveTab = 'TRIAGE' | 'STUDIO' | 'SCHEDULE' | 'HABITS' | 'COACH' | 'SUBMISSION' | 'DRIVE';
