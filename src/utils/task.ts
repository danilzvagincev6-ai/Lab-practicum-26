import {
  Task,
  TaskCounts,
  TaskPriority,
  TaskStatus,
  TaskStatusFilter,
} from '../types/task';

export const PRIORITY_LABELS: Record<TaskPriority, string> = {
  low: 'Низкий',
  medium: 'Средний',
  high: 'Высокий',
};

export const STATUS_LABELS: Record<TaskStatus, string> = {
  active: 'В работе',
  completed: 'Выполнено',
};

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export function countTasksByStatus(tasks: Task[]): TaskCounts {
  return {
    total: tasks.length,
    active: tasks.filter((task) => task.status === 'active').length,
    completed: tasks.filter((task) => task.status === 'completed').length,
  };
}

export function sortTasksByPriority(tasks: Task[]): Task[] {
  return [...tasks].sort(
    (a, b) => PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority]
  );
}

export function filterTasksByStatus(
  tasks: Task[],
  filter: TaskStatusFilter
): Task[] {
  if (filter === 'all') {
    return tasks;
  }
  return tasks.filter((task) => task.status === filter);
}

export function isTaskOverdue(task: Task, now: Date = new Date()): boolean {
  if (!task.dueDate) {
    return false;
  }
  const dueTime = new Date(task.dueDate).getTime();
  if (Number.isNaN(dueTime)) {
    return false;
  }
  return dueTime < now.getTime();
}

export function getCompletionRatio(completed: number, total: number): number {
  if (total <= 0) {
    return 0;
  }
  return Math.min(Math.max(completed / total, 0), 1);
}

export function formatTaskDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  return `${day}.${month}.${date.getFullYear()}`;
}
  export function getToggledStatus(status: TaskStatus): TaskStatus {
  return status === 'active' ? 'completed' : 'active';
}
