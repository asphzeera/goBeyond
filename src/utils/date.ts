import { DateKey } from '../types';

export const MONTH_NAMES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const WEEKDAY_SHORT = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
export const WEEKDAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export function toDateKey(date: Date): DateKey {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayKey(): DateKey {
  return toDateKey(new Date());
}

export function parseDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDateLong(key: DateKey): string {
  const date = parseDateKey(key);
  const weekday = WEEKDAY_NAMES[date.getDay()];
  const day = date.getDate();
  const month = MONTH_NAMES[date.getMonth()];
  return `${weekday}, ${day} de ${month}`;
}

export function formatDateShort(key: DateKey): string {
  const [, m, d] = key.split('-');
  return `${d}/${m}`;
}

export function addDays(key: DateKey, amount: number): DateKey {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

/**
 * Retorna matriz linear de células (null para espaços vazios antes do dia 1)
 */
export function getMonthGrid(year: number, monthIndex: number): (DateKey | null)[] {
  const firstDay = new Date(year, monthIndex, 1);
  const startWeekday = firstDay.getDay();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: (DateKey | null)[] = [];
  for (let i = 0; i < startWeekday; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toDateKey(new Date(year, monthIndex, d)));
  }
  return cells;
}

/**
 * Retorna os 7 dias da semana (Dom..Sáb) contendo a data base
 */
export function getWeekDates(baseKey: DateKey): DateKey[] {
  const base = parseDateKey(baseKey);
  const startOfWeek = new Date(base);
  startOfWeek.setDate(base.getDate() - base.getDay());

  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    return toDateKey(d);
  });
}

/**
 * Retorna os últimos N dias terminando hoje (em ordem cronológica)
 */
export function getLastNDays(n: number): DateKey[] {
  const today = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (n - 1 - i));
    return toDateKey(d);
  });
}

/**
 * Calcula sequência atual (streak) de dias concluídos até hoje ou ontem
 */
export function calculateStreak(completedDates: DateKey[]): number {
  if (completedDates.length === 0) return 0;
  const set = new Set(completedDates);
  const today = getTodayKey();
  let cursor = set.has(today) ? today : addDays(today, -1);
  let streak = 0;

  while (set.has(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}
