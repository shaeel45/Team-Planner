import { SpaceType, Task, TaskFormData, TaskStatus } from '@/types/task';
import { applyMove, normalizeOrder } from '@/lib/board';

const STORAGE_KEYS: Record<SpaceType, string> = {
  personal: 'team_planner_personal_v1',
  team: 'team_planner_team_v1',
};

const MAX_TASKS_PER_SPACE = 5;
const SIMULATED_DELAY_MS = 1000;
const FAILURE_RATE = 0.2;

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ApiError';
  }
}

export class LimitReachedError extends Error {
  constructor() {
    super('Task limit reached for this space.');
    this.name = 'LimitReachedError';
  }
}

function simulateNetwork(): Promise<void> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (Math.random() < FAILURE_RATE) {
        reject(new ApiError('Network request failed (simulated 20% error). Please try again.'));
      } else {
        resolve();
      }
    }, SIMULATED_DELAY_MS);
  });
}

function readFromStorage(space: SpaceType): Task[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[space]);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Task[];
    return Array.isArray(parsed) ? parsed.filter((t) => t.space === space) : [];
  } catch {
    return [];
  }
}

function writeToStorage(space: SpaceType, tasks: Task[]): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(STORAGE_KEYS[space], JSON.stringify(tasks));
}

function isoDate(offsetDays: number): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  return date.toISOString().slice(0, 10);
}

interface Seed {
  title: string;
  status: TaskStatus;
  /** Days from today, resolved when the workspace is first opened. */
  dueOffset: number;
}

/** A first-run board so the workspace opens with something real to move. */
const SEED_BLUEPRINTS: Record<SpaceType, Seed[]> = {
  personal: [
    { title: 'Draft the Q3 product narrative', status: 'Doing', dueOffset: 2 },
    { title: 'Review design tokens with Priya', status: 'To do', dueOffset: 0 },
    { title: 'Outline the onboarding checklist', status: 'To do', dueOffset: 5 },
    { title: 'Ship empty states for the planner', status: 'Done', dueOffset: -1 },
  ],
  team: [
    { title: 'Finalize sprint 14 scope', status: 'Doing', dueOffset: 1 },
    { title: 'Audit the permissions matrix', status: 'To do', dueOffset: 3 },
    { title: 'Publish the v2.4 changelog', status: 'To do', dueOffset: -2 },
    { title: 'Write up retro notes from launch', status: 'Done', dueOffset: -4 },
  ],
};

function seedIfEmpty(space: SpaceType): void {
  if (typeof window === 'undefined') return;

  if (window.localStorage.getItem(STORAGE_KEYS[space]) !== null) return;

  const now = Date.now();
  const counters: Record<TaskStatus, number> = { 'To do': 0, Doing: 0, Done: 0 };

  const seeded: Task[] = SEED_BLUEPRINTS[space].map((seed, index) => {
    const order = counters[seed.status]++;
    return {
      id: crypto.randomUUID(),
      space,
      title: seed.title,
      dueDate: isoDate(seed.dueOffset),
      status: seed.status,
      createdAt: now - index * 60_000,
      order,
    };
  });

  writeToStorage(space, seeded);
}

export const fakeApi = {
  async fetchTasks(space: SpaceType): Promise<Task[]> {
    await simulateNetwork();
    seedIfEmpty(space);
    return normalizeOrder(readFromStorage(space));
  },

  async createTask(space: SpaceType, data: TaskFormData): Promise<Task[]> {
    await simulateNetwork();
    const current = readFromStorage(space);

    if (current.length >= MAX_TASKS_PER_SPACE) {
      throw new LimitReachedError();
    }

    const newTask: Task = {
      id: crypto.randomUUID(),
      space,
      title: data.title.trim(),
      dueDate: data.dueDate,
      status: data.status,
      createdAt: Date.now(),
      order: 0,
    };

    const next = applyMove([...current, newTask], newTask.id, data.status, 0);
    writeToStorage(space, next);
    return next;
  },

  async updateTask(space: SpaceType, id: string, data: Partial<TaskFormData>): Promise<Task[]> {
    await simulateNetwork();
    const current = readFromStorage(space);
    const existing = current.find((t) => t.id === id);

    if (!existing) {
      throw new ApiError('Task not found in this space.');
    }

    const updated: Task = {
      ...existing,
      ...data,
      title: data.title !== undefined ? data.title.trim() : existing.title,
    };

    const next = current.map((t) => (t.id === id ? updated : t));
    const reordered =
      existing.status === updated.status
        ? normalizeOrder(next)
        : applyMove(next, id, updated.status, 0);

    writeToStorage(space, reordered);
    return reordered;
  },

  async moveTask(
    space: SpaceType,
    id: string,
    toStatus: TaskStatus,
    toIndex: number,
  ): Promise<Task[]> {
    await simulateNetwork();
    const current = readFromStorage(space);

    if (!current.some((t) => t.id === id)) {
      throw new ApiError('Task not found in this space.');
    }

    const next = applyMove(current, id, toStatus, toIndex);
    writeToStorage(space, next);
    return next;
  },

  async deleteTask(space: SpaceType, id: string): Promise<Task[]> {
    await simulateNetwork();
    const current = readFromStorage(space);
    const next = normalizeOrder(current.filter((t) => t.id !== id));
    writeToStorage(space, next);
    return next;
  },
};
