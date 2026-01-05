
export enum Priority {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High'
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  category: string;
  completed: boolean;
  dueDate?: string;
  dueTime: string;
  difficulty: number; // 1-5
  isAI?: boolean;
}

export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: string;
  date: string;
  positive?: boolean;
}

export interface ScheduleEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  start: number; // 0-24
  duration: number;
  category: 'Focus' | 'Meeting' | 'Personal' | 'Health';
}

export interface HealthLog {
  id: string;
  type: 'Sleep' | 'Water' | 'Exercise' | 'Mood';
  value: number | string;
  timestamp: string;
}

export interface MonthlyReport {
  id: string;
  month: string;
  year: number;
  finance: {
    spent: number;
    income: number;
    topCategory: string;
  };
  health: {
    avgSleep: number;
    avgEnergy: number;
    habitConsistency: number;
  };
}

export interface Insight {
  id: string;
  urgency: 'low' | 'medium' | 'high';
  type: string;
  text: string;
  actionable: string;
}

export interface Habit {
  id: string;
  title: string;
  icon: string;
  completedToday: boolean;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  streak: number;
  bestStreak: number;
  weeklyProgress: boolean[];
}

export interface LearningGoal {
  id: string;
  title: string;
  icon: string;
  progress: number;
  color: string;
}

export interface UserState {
  isPremium: boolean;
  name: string;
  password?: string; // Added for persistence
  lifeScore: number;
  energyLevel: number;
  focusTime: number; 
  onboarded: boolean;
  tasks: Task[];
  expenses: Expense[];
  scheduleEvents: ScheduleEvent[];
  healthLogs: HealthLog[];
  reports: MonthlyReport[];
  insights: Insight[];
  habits: Habit[];
  learningGoals: LearningGoal[];
  referralCount: number;
  monthlyBudget: number;
  monthlyIncome: number; // User set income
  financialInsight?: string | null; // Persisted AI financial advice
}

export enum Page {
  Dashboard = 'dashboard',
  Tasks = 'tasks',
  Schedule = 'schedule',
  Finances = 'finances',
  AIInsights = 'ai_insights',
  Reports = 'reports',
  Health = 'health'
}
