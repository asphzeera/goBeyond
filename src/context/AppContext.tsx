import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CustomArea,
  DailyNote,
  DailyReminder,
  DailyTodo,
  DateKey,
  FinanceTransaction,
  Goal,
  Habit,
  LearningItem,
  LearningType,
  PlannerBlock,
  PlannerPeriod,
  Project,
  ProjectStatus,
  TransactionType,
} from '../types';
import { storageService } from '../services/storage_service';

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

interface AppContextType {
  isLoading: boolean;

  // Home / Dia
  todos: DailyTodo[];
  addTodo: (date: DateKey, title: string) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;

  notes: DailyNote[];
  saveNote: (payload: { id?: string; date: DateKey; title: string; content: string }) => DailyNote;
  deleteNote: (id: string) => void;

  reminders: DailyReminder[];
  addReminder: (date: DateKey, title: string, time?: string) => void;
  toggleReminder: (id: string) => void;
  deleteReminder: (id: string) => void;

  // Planner
  plannerBlocks: PlannerBlock[];
  addPlannerBlock: (date: DateKey, title: string, time: string, period: PlannerPeriod) => void;
  togglePlannerBlock: (id: string) => void;
  deletePlannerBlock: (id: string) => void;

  // Hábitos
  habits: Habit[];
  addHabit: (name: string, frequencyLabel: string) => void;
  toggleHabitDate: (id: string, date: DateKey) => void;
  deleteHabit: (id: string) => void;

  // Metas
  goals: Goal[];
  addGoal: (title: string, category: string, deadline?: string) => void;
  updateGoalProgress: (id: string, progress: number) => void;
  addGoalMilestone: (goalId: string, title: string) => void;
  toggleGoalMilestone: (goalId: string, milestoneId: string) => void;
  deleteGoalMilestone: (goalId: string, milestoneId: string) => void;
  deleteGoal: (id: string) => void;

  // Cursos / Leitura
  learningItems: LearningItem[];
  addLearningItem: (payload: {
    type: LearningType;
    title: string;
    authorOrSource?: string;
    totalUnits: number;
    notes?: string;
  }) => void;
  updateLearningProgress: (id: string, currentUnit: number) => void;
  deleteLearningItem: (id: string) => void;

  // Finanças
  transactions: FinanceTransaction[];
  addTransaction: (payload: {
    type: TransactionType;
    description: string;
    amount: number;
    category: string;
    date: DateKey;
  }) => void;
  deleteTransaction: (id: string) => void;

  // Projetos
  projects: Project[];
  addProject: (title: string, description: string, status?: ProjectStatus) => void;
  updateProjectStatus: (id: string, status: ProjectStatus) => void;
  addProjectTask: (projectId: string, title: string) => void;
  toggleProjectTask: (projectId: string, taskId: string) => void;
  deleteProjectTask: (projectId: string, taskId: string) => void;
  deleteProject: (id: string) => void;

  // Áreas Customizadas (Expansão)
  customAreas: CustomArea[];
  addCustomArea: (name: string, description: string, symbol: string) => CustomArea;
  deleteCustomArea: (id: string) => void;
  addCustomAreaItem: (areaId: string, title: string) => void;
  toggleCustomAreaItem: (areaId: string, itemId: string) => void;
  deleteCustomAreaItem: (areaId: string, itemId: string) => void;
  saveCustomAreaNote: (areaId: string, title: string, content: string, noteId?: string) => void;
  deleteCustomAreaNote: (areaId: string, noteId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true);
  const [todos, setTodos] = useState<DailyTodo[]>([]);
  const [notes, setNotes] = useState<DailyNote[]>([]);
  const [reminders, setReminders] = useState<DailyReminder[]>([]);
  const [plannerBlocks, setPlannerBlocks] = useState<PlannerBlock[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [learningItems, setLearningItems] = useState<LearningItem[]>([]);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [customAreas, setCustomAreas] = useState<CustomArea[]>([]);

  useEffect(() => {
    async function hydrate() {
      try {
        const [
          t,
          n,
          r,
          p,
          h,
          g,
          l,
          f,
          pr,
          ca,
        ] = await Promise.all([
          storageService.getTodos(),
          storageService.getNotes(),
          storageService.getReminders(),
          storageService.getPlanner(),
          storageService.getHabits(),
          storageService.getGoals(),
          storageService.getLearning(),
          storageService.getFinance(),
          storageService.getProjects(),
          storageService.getCustomAreas(),
        ]);
        setTodos(t);
        setNotes(n);
        setReminders(r);
        setPlannerBlocks(p);
        setHabits(h);
        setGoals(g);
        setLearningItems(l);
        setTransactions(f);
        setProjects(pr);
        setCustomAreas(ca);
      } finally {
        setIsLoading(false);
      }
    }
    hydrate();
  }, []);

  // --- TODOS ---
  const addTodo = (date: DateKey, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    const item: DailyTodo = {
      id: makeId('todo'),
      date,
      title: clean,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTodos((prev) => {
      const next = [item, ...prev];
      storageService.saveTodos(next);
      return next;
    });
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t));
      storageService.saveTodos(next);
      return next;
    });
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => {
      const next = prev.filter((t) => t.id !== id);
      storageService.saveTodos(next);
      return next;
    });
  };

  // --- NOTES ---
  const saveNote = (payload: { id?: string; date: DateKey; title: string; content: string }): DailyNote => {
    const now = new Date().toISOString();
    const cleanTitle = payload.title.trim() || 'Nota sem título';
    let saved: DailyNote = {
      id: payload.id || makeId('note'),
      date: payload.date,
      title: cleanTitle,
      content: payload.content,
      createdAt: now,
      updatedAt: now,
    };

    setNotes((prev) => {
      const exists = prev.find((n) => n.id === saved.id);
      let next: DailyNote[];
      if (exists) {
        saved = { ...exists, title: cleanTitle, content: payload.content, updatedAt: now };
        next = prev.map((n) => (n.id === saved.id ? saved : n));
      } else {
        next = [saved, ...prev];
      }
      storageService.saveNotes(next);
      return next;
    });
    return saved;
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      storageService.saveNotes(next);
      return next;
    });
  };

  // --- REMINDERS ---
  const addReminder = (date: DateKey, title: string, time?: string) => {
    const clean = title.trim();
    if (!clean) return;
    const item: DailyReminder = {
      id: makeId('rem'),
      date,
      title: clean,
      time: time?.trim() || undefined,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setReminders((prev) => {
      const next = [item, ...prev];
      storageService.saveReminders(next);
      return next;
    });
  };

  const toggleReminder = (id: string) => {
    setReminders((prev) => {
      const next = prev.map((r) => (r.id === id ? { ...r, completed: !r.completed } : r));
      storageService.saveReminders(next);
      return next;
    });
  };

  const deleteReminder = (id: string) => {
    setReminders((prev) => {
      const next = prev.filter((r) => r.id !== id);
      storageService.saveReminders(next);
      return next;
    });
  };

  // --- PLANNER ---
  const addPlannerBlock = (date: DateKey, title: string, time: string, period: PlannerPeriod) => {
    const clean = title.trim();
    if (!clean) return;
    const item: PlannerBlock = {
      id: makeId('plan'),
      date,
      title: clean,
      time: time.trim() || '--:--',
      period,
      completed: false,
    };
    setPlannerBlocks((prev) => {
      const next = [...prev, item].sort((a, b) => a.time.localeCompare(b.time));
      storageService.savePlanner(next);
      return next;
    });
  };

  const togglePlannerBlock = (id: string) => {
    setPlannerBlocks((prev) => {
      const next = prev.map((b) => (b.id === id ? { ...b, completed: !b.completed } : b));
      storageService.savePlanner(next);
      return next;
    });
  };

  const deletePlannerBlock = (id: string) => {
    setPlannerBlocks((prev) => {
      const next = prev.filter((b) => b.id !== id);
      storageService.savePlanner(next);
      return next;
    });
  };

  // --- HABITS ---
  const addHabit = (name: string, frequencyLabel: string) => {
    const clean = name.trim();
    if (!clean) return;
    const item: Habit = {
      id: makeId('hab'),
      name: clean,
      frequencyLabel: frequencyLabel.trim() || 'Todos os dias',
      completedDates: [],
      createdAt: new Date().toISOString(),
    };
    setHabits((prev) => {
      const next = [item, ...prev];
      storageService.saveHabits(next);
      return next;
    });
  };

  const toggleHabitDate = (id: string, date: DateKey) => {
    setHabits((prev) => {
      const next = prev.map((h) => {
        if (h.id !== id) return h;
        const exists = h.completedDates.includes(date);
        const completedDates = exists
          ? h.completedDates.filter((d) => d !== date)
          : [...h.completedDates, date];
        return { ...h, completedDates };
      });
      storageService.saveHabits(next);
      return next;
    });
  };

  const deleteHabit = (id: string) => {
    setHabits((prev) => {
      const next = prev.filter((h) => h.id !== id);
      storageService.saveHabits(next);
      return next;
    });
  };

  // --- GOALS ---
  const addGoal = (title: string, category: string, deadline?: string) => {
    const clean = title.trim();
    if (!clean) return;
    const item: Goal = {
      id: makeId('goal'),
      title: clean,
      category: category.trim() || 'Pessoal',
      deadline: deadline?.trim() || undefined,
      progress: 0,
      milestones: [],
      createdAt: new Date().toISOString(),
    };
    setGoals((prev) => {
      const next = [item, ...prev];
      storageService.saveGoals(next);
      return next;
    });
  };

  const updateGoalProgress = (id: string, progress: number) => {
    const clamped = Math.max(0, Math.min(100, Math.round(progress)));
    setGoals((prev) => {
      const next = prev.map((g) => (g.id === id ? { ...g, progress: clamped } : g));
      storageService.saveGoals(next);
      return next;
    });
  };

  const addGoalMilestone = (goalId: string, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setGoals((prev) => {
      const next = prev.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = [...g.milestones, { id: makeId('ms'), title: clean, done: false }];
        const doneCount = milestones.filter((m) => m.done).length;
        const progress = Math.round((doneCount / milestones.length) * 100);
        return { ...g, milestones, progress };
      });
      storageService.saveGoals(next);
      return next;
    });
  };

  const toggleGoalMilestone = (goalId: string, milestoneId: string) => {
    setGoals((prev) => {
      const next = prev.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = g.milestones.map((m) =>
          m.id === milestoneId ? { ...m, done: !m.done } : m
        );
        const doneCount = milestones.filter((m) => m.done).length;
        const progress = milestones.length > 0 ? Math.round((doneCount / milestones.length) * 100) : g.progress;
        return { ...g, milestones, progress };
      });
      storageService.saveGoals(next);
      return next;
    });
  };

  const deleteGoalMilestone = (goalId: string, milestoneId: string) => {
    setGoals((prev) => {
      const next = prev.map((g) => {
        if (g.id !== goalId) return g;
        const milestones = g.milestones.filter((m) => m.id !== milestoneId);
        const doneCount = milestones.filter((m) => m.done).length;
        const progress = milestones.length > 0 ? Math.round((doneCount / milestones.length) * 100) : g.progress;
        return { ...g, milestones, progress };
      });
      storageService.saveGoals(next);
      return next;
    });
  };

  const deleteGoal = (id: string) => {
    setGoals((prev) => {
      const next = prev.filter((g) => g.id !== id);
      storageService.saveGoals(next);
      return next;
    });
  };

  // --- LEARNING (CURSOS / LEITURA) ---
  const addLearningItem = (payload: {
    type: LearningType;
    title: string;
    authorOrSource?: string;
    totalUnits: number;
    notes?: string;
  }) => {
    const clean = payload.title.trim();
    if (!clean) return;
    const total = Math.max(1, Math.round(payload.totalUnits || 1));
    const item: LearningItem = {
      id: makeId('learn'),
      type: payload.type,
      title: clean,
      authorOrSource: payload.authorOrSource?.trim() || undefined,
      currentUnit: 0,
      totalUnits: total,
      unitLabel: payload.type === 'livro' ? 'páginas' : 'aulas',
      notes: payload.notes?.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    setLearningItems((prev) => {
      const next = [item, ...prev];
      storageService.saveLearning(next);
      return next;
    });
  };

  const updateLearningProgress = (id: string, currentUnit: number) => {
    setLearningItems((prev) => {
      const next = prev.map((item) => {
        if (item.id !== id) return item;
        const clamped = Math.max(0, Math.min(item.totalUnits, Math.round(currentUnit)));
        return { ...item, currentUnit: clamped };
      });
      storageService.saveLearning(next);
      return next;
    });
  };

  const deleteLearningItem = (id: string) => {
    setLearningItems((prev) => {
      const next = prev.filter((i) => i.id !== id);
      storageService.saveLearning(next);
      return next;
    });
  };

  // --- FINANCE ---
  const addTransaction = (payload: {
    type: TransactionType;
    description: string;
    amount: number;
    category: string;
    date: DateKey;
  }) => {
    const clean = payload.description.trim();
    if (!clean || isNaN(payload.amount) || payload.amount <= 0) return;
    const item: FinanceTransaction = {
      id: makeId('fin'),
      type: payload.type,
      description: clean,
      amount: Number(payload.amount.toFixed(2)),
      category: payload.category.trim() || 'Geral',
      date: payload.date,
      createdAt: new Date().toISOString(),
    };
    setTransactions((prev) => {
      const next = [item, ...prev];
      storageService.saveFinance(next);
      return next;
    });
  };

  const deleteTransaction = (id: string) => {
    setTransactions((prev) => {
      const next = prev.filter((t) => t.id !== id);
      storageService.saveFinance(next);
      return next;
    });
  };

  // --- PROJECTS ---
  const addProject = (title: string, description: string, status: ProjectStatus = 'ativo') => {
    const clean = title.trim();
    if (!clean) return;
    const item: Project = {
      id: makeId('proj'),
      title: clean,
      description: description.trim(),
      status,
      tasks: [],
      createdAt: new Date().toISOString(),
    };
    setProjects((prev) => {
      const next = [item, ...prev];
      storageService.saveProjects(next);
      return next;
    });
  };

  const updateProjectStatus = (id: string, status: ProjectStatus) => {
    setProjects((prev) => {
      const next = prev.map((p) => (p.id === id ? { ...p, status } : p));
      storageService.saveProjects(next);
      return next;
    });
  };

  const addProjectTask = (projectId: string, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId
          ? { ...p, tasks: [...p.tasks, { id: makeId('ptask'), title: clean, done: false }] }
          : p
      );
      storageService.saveProjects(next);
      return next;
    });
  };

  const toggleProjectTask = (projectId: string, taskId: string) => {
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              tasks: p.tasks.map((t) => (t.id === taskId ? { ...t, done: !t.done } : t)),
            }
          : p
      );
      storageService.saveProjects(next);
      return next;
    });
  };

  const deleteProjectTask = (projectId: string, taskId: string) => {
    setProjects((prev) => {
      const next = prev.map((p) =>
        p.id === projectId ? { ...p, tasks: p.tasks.filter((t) => t.id !== taskId) } : p
      );
      storageService.saveProjects(next);
      return next;
    });
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => {
      const next = prev.filter((p) => p.id !== id);
      storageService.saveProjects(next);
      return next;
    });
  };

  // --- CUSTOM AREAS (EXPANSÃO) ---
  const addCustomArea = (name: string, description: string, symbol: string): CustomArea => {
    const item: CustomArea = {
      id: makeId('area'),
      name: name.trim(),
      description: description.trim() || 'Espaço personalizado',
      symbol: symbol.trim() || '◈',
      items: [],
      notes: [],
      createdAt: new Date().toISOString(),
    };
    setCustomAreas((prev) => {
      const next = [...prev, item];
      storageService.saveCustomAreas(next);
      return next;
    });
    return item;
  };

  const deleteCustomArea = (id: string) => {
    setCustomAreas((prev) => {
      const next = prev.filter((a) => a.id !== id);
      storageService.saveCustomAreas(next);
      return next;
    });
  };

  const addCustomAreaItem = (areaId: string, title: string) => {
    const clean = title.trim();
    if (!clean) return;
    setCustomAreas((prev) => {
      const next = prev.map((a) =>
        a.id === areaId
          ? { ...a, items: [{ id: makeId('citem'), title: clean, done: false }, ...a.items] }
          : a
      );
      storageService.saveCustomAreas(next);
      return next;
    });
  };

  const toggleCustomAreaItem = (areaId: string, itemId: string) => {
    setCustomAreas((prev) => {
      const next = prev.map((a) =>
        a.id === areaId
          ? {
              ...a,
              items: a.items.map((it) => (it.id === itemId ? { ...it, done: !it.done } : it)),
            }
          : a
      );
      storageService.saveCustomAreas(next);
      return next;
    });
  };

  const deleteCustomAreaItem = (areaId: string, itemId: string) => {
    setCustomAreas((prev) => {
      const next = prev.map((a) =>
        a.id === areaId ? { ...a, items: a.items.filter((it) => it.id !== itemId) } : a
      );
      storageService.saveCustomAreas(next);
      return next;
    });
  };

  const saveCustomAreaNote = (areaId: string, title: string, content: string, noteId?: string) => {
    const cleanTitle = title.trim() || 'Anotação';
    const now = new Date().toISOString();
    setCustomAreas((prev) => {
      const next = prev.map((a) => {
        if (a.id !== areaId) return a;
        const exists = noteId && a.notes.find((n) => n.id === noteId);
        const notes = exists
          ? a.notes.map((n) =>
              n.id === noteId ? { ...n, title: cleanTitle, content, updatedAt: now } : n
            )
          : [{ id: makeId('cnote'), title: cleanTitle, content, updatedAt: now }, ...a.notes];
        return { ...a, notes };
      });
      storageService.saveCustomAreas(next);
      return next;
    });
  };

  const deleteCustomAreaNote = (areaId: string, noteId: string) => {
    setCustomAreas((prev) => {
      const next = prev.map((a) =>
        a.id === areaId ? { ...a, notes: a.notes.filter((n) => n.id !== noteId) } : a
      );
      storageService.saveCustomAreas(next);
      return next;
    });
  };

  return (
    <AppContext.Provider
      value={{
        isLoading,
        todos,
        addTodo,
        toggleTodo,
        deleteTodo,
        notes,
        saveNote,
        deleteNote,
        reminders,
        addReminder,
        toggleReminder,
        deleteReminder,
        plannerBlocks,
        addPlannerBlock,
        togglePlannerBlock,
        deletePlannerBlock,
        habits,
        addHabit,
        toggleHabitDate,
        deleteHabit,
        goals,
        addGoal,
        updateGoalProgress,
        addGoalMilestone,
        toggleGoalMilestone,
        deleteGoalMilestone,
        deleteGoal,
        learningItems,
        addLearningItem,
        updateLearningProgress,
        deleteLearningItem,
        transactions,
        addTransaction,
        deleteTransaction,
        projects,
        addProject,
        updateProjectStatus,
        addProjectTask,
        toggleProjectTask,
        deleteProjectTask,
        deleteProject,
        customAreas,
        addCustomArea,
        deleteCustomArea,
        addCustomAreaItem,
        toggleCustomAreaItem,
        deleteCustomAreaItem,
        saveCustomAreaNote,
        deleteCustomAreaNote,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp deve ser usado dentro de AppProvider');
  return ctx;
};
