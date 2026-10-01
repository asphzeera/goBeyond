export type CompletionStatus = 'sim' | 'parcial' | 'nao';

export type DifficultyRating = 1 | 2 | 3 | 4 | 5;

export interface ObjectiveData {
  goal: string;              // "O que você quer alcançar?"
  identityReason: string;    // "Por que isso é importante para quem você quer se tornar?"
  createdAt: string;
}

export interface DailyTask {
  id: string;
  dayNumber: number;
  instruction: string;
  createdAt: string;
  completedAt?: string;
  completionStatus?: CompletionStatus;
  difficulty?: DifficultyRating;
}

export type AIProvider = 'deepseek' | 'gemini' | 'openai';

export interface AppSettings {
  provider: AIProvider;
  apiKey: string;
  model: string;
}

export interface CalibrationParams {
  objetivo_do_usuario: string;
  motivo_do_usuario: string;
  tarefa_anterior: string;
  status_de_conclusao: string;
  dificuldade_1_a_5: number;
}
