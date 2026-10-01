import React, { createContext, useContext, useState, useEffect } from 'react';
import { ObjectiveData, DailyTask, AppSettings, CompletionStatus, DifficultyRating } from '../types';
import { storageService } from '../services/storage_service';
import { aiService } from '../services/ai_service';
import { DEFAULT_SETTINGS } from '../config/env';

interface AppContextType {
  objective: ObjectiveData | null;
  currentTask: DailyTask | null;
  history: DailyTask[];
  settings: AppSettings;
  isLoading: boolean;
  isCalibrating: boolean;
  setGoalAndReason: (goal: string, identityReason: string) => Promise<void>;
  submitFeedback: (status: CompletionStatus, difficulty: DifficultyRating) => Promise<void>;
  updateSettings: (newSettings: AppSettings) => Promise<void>;
  resetAll: () => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [objective, setObjective] = useState<ObjectiveData | null>(null);
  const [currentTask, setCurrentTask] = useState<DailyTask | null>(null);
  const [history, setHistory] = useState<DailyTask[]>([]);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);

  // Load saved data on startup
  useEffect(() => {
    async function loadData() {
      try {
        const [savedObjective, savedTask, savedHistory, savedSettings] = await Promise.all([
          storageService.getObjective(),
          storageService.getCurrentTask(),
          storageService.getHistory(),
          storageService.getSettings(),
        ]);

        setObjective(savedObjective);
        setCurrentTask(savedTask);
        setHistory(savedHistory);
        setSettings(savedSettings);
      } catch (err) {
        console.error('Falha ao carregar estado inicial:', err);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  const setGoalAndReason = async (goal: string, identityReason: string) => {
    setIsCalibrating(true);
    try {
      const newObjective: ObjectiveData = {
        goal: goal.trim(),
        identityReason: identityReason.trim(),
        createdAt: new Date().toISOString(),
      };

      await storageService.saveObjective(newObjective);
      setObjective(newObjective);

      // Generate the initial micro-task for Day 1
      const initialTaskText = await aiService.generateInitialTask(
        newObjective.goal,
        newObjective.identityReason,
        settings
      );

      const day1Task: DailyTask = {
        id: `task_${Date.now()}`,
        dayNumber: 1,
        instruction: initialTaskText,
        createdAt: new Date().toISOString(),
      };

      await storageService.saveCurrentTask(day1Task);
      setCurrentTask(day1Task);
    } finally {
      setIsCalibrating(false);
    }
  };

  const submitFeedback = async (status: CompletionStatus, difficulty: DifficultyRating) => {
    if (!currentTask || !objective) return;

    setIsCalibrating(true);
    try {
      const completedTask: DailyTask = {
        ...currentTask,
        completedAt: new Date().toISOString(),
        completionStatus: status,
        difficulty: difficulty,
      };

      // Add completed task to history
      await storageService.appendToHistory(completedTask);
      const updatedHistory = [completedTask, ...history.filter(h => h.id !== completedTask.id)];
      setHistory(updatedHistory);

      // Status textual para o Prompt do Sistema
      const statusMap: Record<CompletionStatus, string> = {
        sim: 'Concluída com sucesso',
        parcial: 'Concluída parcialmente',
        nao: 'Não concluída',
      };

      // Calibrate next task via AI Calibration Engine
      const nextTaskText = await aiService.generateNextTask(
        {
          objetivo_do_usuario: objective.goal,
          motivo_do_usuario: objective.identityReason,
          tarefa_anterior: currentTask.instruction,
          status_de_conclusao: statusMap[status],
          dificuldade_1_a_5: difficulty,
        },
        settings
      );

      const nextDayTask: DailyTask = {
        id: `task_${Date.now()}`,
        dayNumber: currentTask.dayNumber + 1,
        instruction: nextTaskText,
        createdAt: new Date().toISOString(),
      };

      await storageService.saveCurrentTask(nextDayTask);
      setCurrentTask(nextDayTask);
    } finally {
      setIsCalibrating(false);
    }
  };

  const updateSettings = async (newSettings: AppSettings) => {
    await storageService.saveSettings(newSettings);
    setSettings(newSettings);
  };

  const resetAll = async () => {
    await storageService.clearAll();
    setObjective(null);
    setCurrentTask(null);
    setHistory([]);
  };

  return (
    <AppContext.Provider
      value={{
        objective,
        currentTask,
        history,
        settings,
        isLoading,
        isCalibrating,
        setGoalAndReason,
        submitFeedback,
        updateSettings,
        resetAll,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp deve ser usado dentro de um AppProvider');
  }
  return context;
};
