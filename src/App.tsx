import { useState } from 'react';
import { ActiveTab, Task, Habit, DeliverableType, TriageResponse } from './types';
import { INITIAL_TASKS, INITIAL_HABITS } from './data/mockTasks';
import { Navbar } from './components/Navbar';
import { CrisisDashboard } from './components/CrisisDashboard';
import { DeliverableStudio } from './components/DeliverableStudio';
import { ScheduleSimulator } from './components/ScheduleSimulator';
import { HabitsTracker } from './components/HabitsTracker';
import { CrisisCoachChat } from './components/CrisisCoachChat';
import { HackathonSubmissionTab } from './components/HackathonSubmissionTab';
import { GoogleDriveTab } from './components/GoogleDriveTab';
import { VoiceBriefingModal } from './components/VoiceBriefingModal';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);
  const [habits, setHabits] = useState<Habit[]>(INITIAL_HABITS);
  const [activeTab, setActiveTab] = useState<ActiveTab>('TRIAGE');
  const [isTriaging, setIsTriaging] = useState(false);
  const [triageData, setTriageData] = useState<TriageResponse | null>(null);
  const [isVoiceOpen, setIsVoiceOpen] = useState(false);
  
  // Studio preloading
  const [studioTargetTask, setStudioTargetTask] = useState<Task | null>(null);
  const [studioTargetType, setStudioTargetType] = useState<DeliverableType>('EXECUTIVE_OUTLINE');

  const handleAddTask = (newTaskData: Omit<Task, 'id' | 'status'>) => {
    const newTask: Task = {
      ...newTaskData,
      id: `task-${Date.now()}`,
      status: 'PENDING'
    };
    setTasks(prev => [newTask, ...prev]);
  };

  const handleUpdateTaskStatus = (id: string, status: Task['status']) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
  };

  const handleTriggerAgenticTriage = async () => {
    setIsTriaging(true);
    try {
      const res = await fetch('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tasks: tasks.filter(t => t.status !== 'COMPLETED'),
          userContext: 'Vibe2Ship Hackathon Participant managing urgent technical & academic deliverables'
        })
      });
      const data = await res.json();
      if (data.success && data.triage) {
        setTriageData(data.triage);
        // Apply AI priorities to existing tasks
        if (data.triage.triagedTasks) {
          setTasks(prev => prev.map(t => {
            const match = data.triage.triagedTasks.find((tt: any) => tt.id === t.id);
            if (match) {
              return {
                ...t,
                aiPriority: match.aiPriority,
                aiRecommendation: match.aiRecommendation,
                recommendedActionType: match.rescueActionType
              };
            }
            return t;
          }));
        }
      } else {
        alert("⚠️ Triage fallback engaged: Prioritizing VP Revenue Deck and CS304 extension request.");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsTriaging(false);
    }
  };

  const handleSelectTaskForStudio = (task: Task, draftType?: DeliverableType) => {
    setStudioTargetTask(task);
    if (draftType) setStudioTargetType(draftType);
    setActiveTab('STUDIO');
  };

  const handleToggleHabit = (habitId: string) => {
    setHabits(prev => prev.map(h => {
      if (h.id === habitId) {
        const nextStatus = !h.completedToday;
        return {
          ...h,
          completedToday: nextStatus,
          streakDays: nextStatus ? h.streakDays + 1 : Math.max(1, h.streakDays - 1)
        };
      }
      return h;
    }));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans antialiased selection:bg-rose-500 selection:text-white flex flex-col">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        tasks={tasks}
        onTriggerTriage={handleTriggerAgenticTriage}
        isTriaging={isTriaging}
        onOpenVoiceBriefing={() => setIsVoiceOpen(true)}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {activeTab === 'TRIAGE' && (
          <CrisisDashboard
            tasks={tasks}
            onAddTask={handleAddTask}
            onUpdateStatus={handleUpdateTaskStatus}
            onSelectTaskForStudio={handleSelectTaskForStudio}
            triageSummary={triageData?.summary}
            urgencyScore={triageData?.urgencyScore || 88}
            scheduleHacks={triageData?.proactiveScheduleHacks}
          />
        )}

        {activeTab === 'STUDIO' && (
          <DeliverableStudio
            tasks={tasks.filter(t => t.status !== 'COMPLETED')}
            initialSelectedTask={studioTargetTask}
            initialDeliverableType={studioTargetType}
          />
        )}

        {activeTab === 'SCHEDULE' && (
          <ScheduleSimulator
            tasks={tasks}
            onStartSprint={(id) => {
              handleUpdateTaskStatus(id, 'IN_PROGRESS');
              setActiveTab('TRIAGE');
            }}
          />
        )}

        {activeTab === 'HABITS' && (
          <HabitsTracker
            habits={habits}
            onToggleHabit={handleToggleHabit}
          />
        )}

        {activeTab === 'COACH' && (
          <CrisisCoachChat
            tasks={tasks}
          />
        )}

        {activeTab === 'SUBMISSION' && (
          <HackathonSubmissionTab
            tasks={tasks}
          />
        )}

        {activeTab === 'DRIVE' && (
          <GoogleDriveTab
            tasks={tasks}
          />
        )}
      </main>

      {/* Voice Briefing Popup */}
      <VoiceBriefingModal
        isOpen={isVoiceOpen}
        onClose={() => setIsVoiceOpen(false)}
        tasks={tasks}
      />

      {/* Humble Clean Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 py-6 text-center text-xs text-slate-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>⚡ ChronoRescue AI • Problem Statement 1: The Last-Minute Life Saver</span>
          <span>Vibe2Ship Hackathon 2026 Submission • Built with Google AI Studio & Gemini 2.5 Flash</span>
        </div>
      </footer>
    </div>
  );
}
