export const TASK_STATUSES = ['To do', 'Doing', 'Done'] as const;

export type SpaceType = 'personal' | 'team';

export type TaskStatus = (typeof TASK_STATUSES)[number];

export type TeamRole = 'Owner' | 'Member' | 'Guest';

export interface Task {
  id: string;
  space: SpaceType;
  title: string;
  dueDate: string;
  status: TaskStatus;
  createdAt: number;
  /**
   * Position inside the task's status column, ascending: 0 sits at the top.
   * Tasks stored before ordering existed fall back to their stored order.
   */
  order: number;
}

export interface TaskFormData {
  title: string;
  dueDate: string;
  status: TaskStatus;
}
