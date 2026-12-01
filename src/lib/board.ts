import { TASK_STATUSES, Task, TaskStatus } from '@/types/task';

/** One dot colour per column. Colour lives on data, never on the chrome. */
export const STATUS_DOT: Record<TaskStatus, string> = {
  'To do': '#a9a497',
  Doing: '#b0512b',
  Done: '#4c6539',
};

/**
 * Ascending by `order`, keeping legacy tasks (no order yet) in their stored
 * sequence so nothing jumps around on first load.
 */
export function sortByOrder(a: Task, b: Task): number {
  const ao = Number.isFinite(a.order) ? a.order : null;
  const bo = Number.isFinite(b.order) ? b.order : null;

  if (ao !== null && bo !== null) return ao - bo;
  if (ao !== null) return -1;
  if (bo !== null) return 1;
  return 0;
}

export function groupTasks(tasks: Task[]): Record<TaskStatus, Task[]> {
  const columns: Record<TaskStatus, Task[]> = { 'To do': [], Doing: [], Done: [] };

  for (const task of tasks) {
    columns[task.status]?.push(task);
  }
  for (const status of TASK_STATUSES) {
    columns[status].sort(sortByOrder);
  }
  return columns;
}

/** Rewrites every column to a tidy 0..n-1 sequence. */
export function normalizeOrder(tasks: Task[]): Task[] {
  const columns = groupTasks(tasks);
  const next: Task[] = [];

  for (const status of TASK_STATUSES) {
    columns[status].forEach((task, index) => {
      next.push(task.order === index ? task : { ...task, order: index });
    });
  }
  return next;
}

/**
 * Moves a task to `toStatus` at `toIndex`, where the index refers to a slot in
 * the destination column *before* the task is removed.
 */
export function applyMove(
  tasks: Task[],
  taskId: string,
  toStatus: TaskStatus,
  toIndex: number,
): Task[] {
  const moving = tasks.find((task) => task.id === taskId);
  if (!moving) return tasks;

  const columns = groupTasks(tasks);
  const fromIndex = columns[moving.status].findIndex((task) => task.id === taskId);

  const rest = tasks.filter((task) => task.id !== taskId);
  const destination = rest.filter((task) => task.status === toStatus).sort(sortByOrder);

  let insertAt = toIndex;
  if (moving.status === toStatus && fromIndex > -1 && fromIndex < toIndex) {
    insertAt -= 1;
  }
  insertAt = Math.max(0, Math.min(insertAt, destination.length));

  destination.splice(insertAt, 0, { ...moving, status: toStatus });

  return normalizeOrder([...rest.filter((task) => task.status !== toStatus), ...destination]);
}

/** Today as a local `YYYY-MM-DD` value. Call from event handlers, not render. */
export function todayISO(): string {
  const now = new Date();
  const local = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return local.toISOString().slice(0, 10);
}

function parseDueDate(value: string): Date | null {  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return null;
  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function daysUntil(value: string): number | null {
  const date = parseDueDate(value);
  if (!date) return null;

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((date.getTime() - today.getTime()) / 86_400_000);
}

export interface DueDateLabel {
  label: string;
  tone: 'overdue' | 'today' | 'normal';
}

export function formatDueDate(value: string): DueDateLabel {
  const date = parseDueDate(value);
  if (!date) return { label: 'No date', tone: 'normal' };

  const diff = daysUntil(value) ?? 0;

  if (diff < 0) {
    return { label: diff === -1 ? '1 day late' : `${Math.abs(diff)} days late`, tone: 'overdue' };
  }
  if (diff === 0) return { label: 'Today', tone: 'today' };
  if (diff === 1) return { label: 'Tomorrow', tone: 'normal' };
  if (diff <= 6) {
    return {
      label: new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date),
      tone: 'normal',
    };
  }

  return { label: formatCalendarDate(value), tone: 'normal' };
}

/** A plain "Nov 30" (or "Nov 30, 25") — used for tasks that can no longer be late. */
export function formatCalendarDate(value: string): string {
  const date = parseDueDate(value);
  if (!date) return 'No date';

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() === new Date().getFullYear() ? {} : { year: '2-digit' }),
  }).format(date);
}
