import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config/env';
import {
  CustomArea,
  DailyNote,
  DailyReminder,
  DailyTodo,
  FinanceTransaction,
  Goal,
  Habit,
  LearningItem,
  PlannerBlock,
  Project,
} from '../types';

async function loadList<T>(key: string): Promise<T[]> {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch (e) {
    console.error(`Erro ao carregar ${key}:`, e);
    return [];
  }
}

async function saveList<T>(key: string, items: T[]): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(items));
  } catch (e) {
    console.error(`Erro ao salvar ${key}:`, e);
  }
}

export const storageService = {
  getTodos: () => loadList<DailyTodo>(STORAGE_KEYS.TODOS),
  saveTodos: (items: DailyTodo[]) => saveList(STORAGE_KEYS.TODOS, items),

  getNotes: () => loadList<DailyNote>(STORAGE_KEYS.NOTES),
  saveNotes: (items: DailyNote[]) => saveList(STORAGE_KEYS.NOTES, items),

  getReminders: () => loadList<DailyReminder>(STORAGE_KEYS.REMINDERS),
  saveReminders: (items: DailyReminder[]) => saveList(STORAGE_KEYS.REMINDERS, items),

  getPlanner: () => loadList<PlannerBlock>(STORAGE_KEYS.PLANNER),
  savePlanner: (items: PlannerBlock[]) => saveList(STORAGE_KEYS.PLANNER, items),

  getHabits: () => loadList<Habit>(STORAGE_KEYS.HABITS),
  saveHabits: (items: Habit[]) => saveList(STORAGE_KEYS.HABITS, items),

  getGoals: () => loadList<Goal>(STORAGE_KEYS.GOALS),
  saveGoals: (items: Goal[]) => saveList(STORAGE_KEYS.GOALS, items),

  getLearning: () => loadList<LearningItem>(STORAGE_KEYS.LEARNING),
  saveLearning: (items: LearningItem[]) => saveList(STORAGE_KEYS.LEARNING, items),

  getFinance: () => loadList<FinanceTransaction>(STORAGE_KEYS.FINANCE),
  saveFinance: (items: FinanceTransaction[]) => saveList(STORAGE_KEYS.FINANCE, items),

  getProjects: () => loadList<Project>(STORAGE_KEYS.PROJECTS),
  saveProjects: (items: Project[]) => saveList(STORAGE_KEYS.PROJECTS, items),

  getCustomAreas: () => loadList<CustomArea>(STORAGE_KEYS.CUSTOM_AREAS),
  saveCustomAreas: (items: CustomArea[]) => saveList(STORAGE_KEYS.CUSTOM_AREAS, items),
};
