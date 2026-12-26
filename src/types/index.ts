export type DateKey = string; // Formato YYYY-MM-DD

export interface DailyTodo {
  id: string;
  date: DateKey;
  title: string;
  completed: boolean;
  createdAt: string;
}

export interface DailyNote {
  id: string;
  date: DateKey;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface DailyReminder {
  id: string;
  date: DateKey;
  title: string;
  time?: string;
  completed: boolean;
  createdAt: string;
}

export type PlannerPeriod = 'manha' | 'tarde' | 'noite';

export interface PlannerBlock {
  id: string;
  date: DateKey;
  time: string;
  title: string;
  period: PlannerPeriod;
  completed: boolean;
}

export interface Habit {
  id: string;
  name: string;
  frequencyLabel: string;
  completedDates: DateKey[];
  createdAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  done: boolean;
}

export interface Goal {
  id: string;
  title: string;
  category: string;
  deadline?: string;
  progress: number; // 0 a 100
  milestones: GoalMilestone[];
  createdAt: string;
}

export type LearningType = 'livro' | 'curso';

export interface LearningItem {
  id: string;
  type: LearningType;
  title: string;
  authorOrSource?: string;
  currentUnit: number;
  totalUnits: number;
  unitLabel: string; // 'páginas' ou 'aulas'
  notes?: string;
  createdAt: string;
}

export type TransactionType = 'entrada' | 'saida';

export interface FinanceTransaction {
  id: string;
  type: TransactionType;
  description: string;
  amount: number;
  category: string;
  date: DateKey;
  createdAt: string;
}

export type ProjectStatus = 'ideia' | 'ativo' | 'pausado' | 'concluido';

export interface ProjectTask {
  id: string;
  title: string;
  done: boolean;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  status: ProjectStatus;
  tasks: ProjectTask[];
  createdAt: string;
}

export interface CustomAreaItem {
  id: string;
  title: string;
  done: boolean;
}

export interface CustomAreaNote {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
}

export interface CustomArea {
  id: string;
  name: string;
  description: string;
  symbol: string;
  items: CustomAreaItem[];
  notes: CustomAreaNote[];
  createdAt: string;
}

export type AppRoute =
  | { name: 'home' }
  | { name: 'note-editor'; date: DateKey; noteId?: string }
  | { name: 'areas' }
  | { name: 'planner' }
  | { name: 'habits' }
  | { name: 'goals' }
  | { name: 'learning' }
  | { name: 'finance' }
  | { name: 'projects' }
  | { name: 'custom-area'; areaId: string };
