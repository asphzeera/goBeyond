import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS, DEFAULT_SETTINGS } from '../config/env';
import { ObjectiveData, DailyTask, AppSettings } from '../types';

export const storageService = {
  async getObjective(): Promise<ObjectiveData | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.OBJECTIVE);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Erro ao ler objetivo:', e);
      return null;
    }
  },

  async saveObjective(objective: ObjectiveData): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.OBJECTIVE, JSON.stringify(objective));
    } catch (e) {
      console.error('Erro ao salvar objetivo:', e);
      throw e;
    }
  },

  async getCurrentTask(): Promise<DailyTask | null> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.CURRENT_TASK);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      console.error('Erro ao ler tarefa atual:', e);
      return null;
    }
  },

  async saveCurrentTask(task: DailyTask | null): Promise<void> {
    try {
      if (task) {
        await AsyncStorage.setItem(STORAGE_KEYS.CURRENT_TASK, JSON.stringify(task));
      } else {
        await AsyncStorage.removeItem(STORAGE_KEYS.CURRENT_TASK);
      }
    } catch (e) {
      console.error('Erro ao salvar tarefa atual:', e);
      throw e;
    }
  },

  async getHistory(): Promise<DailyTask[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Erro ao ler histórico:', e);
      return [];
    }
  },

  async appendToHistory(task: DailyTask): Promise<void> {
    try {
      const history = await this.getHistory();
      // Remove any existing entry for the same day/id to avoid duplicates
      const filtered = history.filter((t) => t.id !== task.id && t.dayNumber !== task.dayNumber);
      filtered.unshift(task);
      await AsyncStorage.setItem(STORAGE_KEYS.HISTORY, JSON.stringify(filtered));
    } catch (e) {
      console.error('Erro ao adicionar histórico:', e);
      throw e;
    }
  },

  async getSettings(): Promise<AppSettings> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (data) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      }
      return DEFAULT_SETTINGS;
    } catch (e) {
      console.error('Erro ao ler configurações:', e);
      return DEFAULT_SETTINGS;
    }
  },

  async saveSettings(settings: AppSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Erro ao salvar configurações:', e);
      throw e;
    }
  },

  async clearAll(): Promise<void> {
    try {
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.OBJECTIVE,
        STORAGE_KEYS.CURRENT_TASK,
        STORAGE_KEYS.HISTORY,
      ]);
    } catch (e) {
      console.error('Erro ao limpar dados:', e);
      throw e;
    }
  },
};
