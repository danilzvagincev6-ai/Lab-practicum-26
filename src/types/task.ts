export type TaskStatus = 'active' | 'completed';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  title: string;
  subject: string;
  priority: TaskPriority;
  status: TaskStatus;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
}

export interface CreateTaskInput {
  title: string;
  subject: string;
  priority: TaskPriority;
  status?: TaskStatus;
  dueDate?: string | null;
}

export type UpdateTaskInput = Partial<CreateTaskInput>;

export type TaskFormValues = Pick<Task, 'title' | 'subject' | 'priority'>;

export type TaskStatusFilter = 'all' | TaskStatus;

export interface TaskCounts {
  total: number;
  active: number;
  completed: number;
}