import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  eachDayOfInterval,
  endOfMonth,
  format,
  getDaysInMonth,
  isSameDay,
  isSameMonth,
  parse,
  startOfMonth,
} from 'date-fns';
import { ptBR } from 'date-fns/locale';

export function parseLocalDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y || 1970, (m || 1) - 1, d || 1);
}

export function toApiDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

export function todayISO(): string {
  return toApiDate(new Date());
}

export function isoDate(year: number, month: number, day: number): string {
  return format(new Date(year, month - 1, day), 'yyyy-MM-dd');
}

/** Difference in calendar days between the date and today (negative = past). */
export function daysUntil(iso: string): number {
  return differenceInCalendarDays(parseLocalDate(iso), parseLocalDate(todayISO()));
}

export function addDaysISO(iso: string, days: number): string {
  return toApiDate(addDays(parseLocalDate(iso), days));
}

export function addMonthsISO(iso: string, months: number): string {
  return toApiDate(addMonths(parseLocalDate(iso), months));
}

export function formatDate(iso: string, pattern = 'dd/MM'): string {
  return format(parseLocalDate(iso), pattern, { locale: ptBR });
}

export function formatLongDate(iso: string): string {
  return capitalize(format(parseLocalDate(iso), "dd 'de' MMMM", { locale: ptBR }));
}

export function formatWeekday(iso: string, pattern = 'EEEE'): string {
  return capitalize(format(parseLocalDate(iso), pattern, { locale: ptBR }));
}

export function capitalize(value: string): string {
  if (!value) return value;
  return value.charAt(0).toUpperCase() + value.slice(1);
}

export function monthName(month: number): string {
  return capitalize(format(new Date(2024, month - 1, 1), 'MMMM', { locale: ptBR }));
}

export function formatMonthYear(month: number, year: number): string {
  return capitalize(format(new Date(year, month - 1, 1), "MMMM 'de' yyyy", { locale: ptBR }));
}

export function formatMonthShort(month: number): string {
  return capitalize(format(new Date(2024, month - 1, 1), 'MMM', { locale: ptBR })).replace('.', '');
}

export function monthRange(month: number, year: number): { start: string; end: string } {
  const start = startOfMonth(new Date(year, month - 1, 1));
  const end = endOfMonth(start);
  return { start: toApiDate(start), end: toApiDate(end) };
}

export function monthOfISO(iso: string): { mes: number; ano: number } {
  const date = parseLocalDate(iso);
  return { mes: date.getMonth() + 1, ano: date.getFullYear() };
}

export interface CalendarDay {
  date: Date;
  iso: string;
  day: number;
  inMonth: boolean;
  isToday: boolean;
}

/** Weeks (Sunday-first) for a month, padded with nulls. */
export function buildMonthWeeks(year: number, month: number): (CalendarDay | null)[][] {
  const first = new Date(year, month - 1, 1);
  const total = getDaysInMonth(first);
  const offset = first.getDay();
  const cells: (CalendarDay | null)[] = Array.from({ length: offset }, () => null);
  const today = new Date();
  for (let day = 1; day <= total; day += 1) {
    const date = new Date(year, month - 1, day);
    cells.push({
      date,
      iso: toApiDate(date),
      day,
      inMonth: true,
      isToday: isSameDay(date, today),
    });
  }
  while (cells.length % 7 !== 0) cells.push(null);
  const weeks: (CalendarDay | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export function eachDate(startISO: string, endISO: string): string[] {
  if (!startISO || !endISO) return [];
  const start = parseLocalDate(startISO);
  const end = parseLocalDate(endISO);
  if (end < start) return [];
  return eachDayOfInterval({ start, end }).map(toApiDate);
}

export function isDateInRange(iso: string, start?: string | null, end?: string | null): boolean {
  if (!start) return false;
  if (!end) return iso === start;
  return iso >= start && iso <= end;
}

export function isSameMonthISO(iso: string, year: number, month: number): boolean {
  return isSameMonth(parseLocalDate(iso), new Date(year, month - 1, 1));
}

export function formatMinutes(totalMinutes: number): string {
  const minutes = Math.max(0, Math.round(totalMinutes));
  if (minutes < 60) return `${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} h` : `${hours} h ${rest} min`;
}

export function formatHoursShort(hours: number): string {
  return `${formatNumber(hours)}h`;
}

export function formatNumber(value: number, digits = 0): string {
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Number.isFinite(value) ? value : 0);
}

export function relativeDue(iso: string): { label: string; tone: 'danger' | 'warning' | 'info' | 'muted' } {
  const days = daysUntil(iso);
  if (days < 0) return { label: `Atrasada há ${Math.abs(days)} dia${Math.abs(days) === 1 ? '' : 's'}`, tone: 'danger' };
  if (days === 0) return { label: 'Vence hoje', tone: 'warning' };
  if (days === 1) return { label: 'Vence amanhã', tone: 'warning' };
  if (days <= 3) return { label: `Vence em ${days} dias`, tone: 'warning' };
  if (days <= 7) return { label: 'Vence esta semana', tone: 'info' };
  return { label: formatDate(iso), tone: 'muted' };
}

export { parse };
