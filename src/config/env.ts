export const STORAGE_KEYS = {
  OBJECTIVE: '@gobeyond/objective',
  CURRENT_TASK: '@gobeyond/current_task',
  HISTORY: '@gobeyond/history',
  SETTINGS: '@gobeyond/settings',
};

export const DEFAULT_SETTINGS = {
  provider: 'gemini' as const,
  apiKey: process.env.EXPO_PUBLIC_AI_API_KEY || '',
  model: 'gemini-1.5-flash',
};
