import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { ApiError } from '../api/client';
import {
  createTaskRequest,
  deleteTaskRequest,
  fetchTasks,
  updateTaskRequest,
} from '../api/tasks';
import { useAuth } from '../auth/AuthContext';
import { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from '../types/task';

export interface TasksContextValue {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
  clearError: () => void;
  refreshTasks: () => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<boolean>;
  updateTask: (id: string, input: UpdateTaskInput) => Promise<boolean>;
  removeTask: (id: string) => Promise<boolean>;
  toggleTaskStatus: (id: string) => Promise<boolean>;
  getTaskById: (id: string) => Task | undefined;
}

export const TasksContext = createContext<TasksContextValue | undefined>(undefined);

interface TasksProviderProps {
  children: ReactNode;
}

export function TasksProvider({ children }: TasksProviderProps) {
  const { accessToken, signOut } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleRequestError = useCallback(
    async (requestError: unknown) => {
      const message =
        requestError instanceof ApiError
          ? requestError.message
          : 'Не удалось выполнить запрос. Попробуйте ещё раз.';
      setError(message);
      if (requestError instanceof ApiError && requestError.status === 401) {
        await signOut();
      }
    },
    [signOut]
  );

  const refreshTasks = useCallback(async () => {
    if (!accessToken) {
      setTasks([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);
    try {
      setTasks(await fetchTasks(accessToken));
    } catch (requestError) {
      await handleRequestError(requestError);
    } finally {
      setIsLoading(false);
    }
  }, [accessToken, handleRequestError]);

  useEffect(() => {
    setTasks([]);
    setError(null);
    void refreshTasks();
  }, [accessToken, refreshTasks]);

  const runMutation = useCallback(
    async <T,>(request: (token: string) => Promise<T>): Promise<T | null> => {
      if (!accessToken) {
        setError('Войдите в аккаунт, чтобы работать с задачами.');
        return null;
      }

      setError(null);
      try {
        return await request(accessToken);
      } catch (requestError) {
        await handleRequestError(requestError);
        return null;
      }
    },
    [accessToken, handleRequestError]
  );

  const createTask = useCallback(
    async (input: CreateTaskInput): Promise<boolean> => {
      const task = await runMutation((token) => createTaskRequest(token, input));
      if (!task) {
        return false;
      }
      setTasks((currentTasks) => [task, ...currentTasks]);
      return true;
    },
    [runMutation]
  );

  const updateTask = useCallback(
    async (id: string, input: UpdateTaskInput): Promise<boolean> => {
      const updatedTask = await runMutation((token) => updateTaskRequest(token, id, input));
      if (!updatedTask) {
        return false;
      }
      setTasks((currentTasks) =>
        currentTasks.map((task) => (task.id === id ? updatedTask : task))
      );
      return true;
    },
    [runMutation]
  );

  const removeTask = useCallback(
    async (id: string): Promise<boolean> => {
      const deletedId = await runMutation(async (token) => {
        await deleteTaskRequest(token, id);
        return id;
      });
      if (!deletedId) {
        return false;
      }
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== id));
      return true;
    },
    [runMutation]
  );

  const toggleTaskStatus = useCallback(
    async (id: string): Promise<boolean> => {
      const task = tasks.find((currentTask) => currentTask.id === id);
      if (!task) {
        return false;
      }
      const nextStatus: TaskStatus = task.status === 'active' ? 'completed' : 'active';
      return updateTask(id, { status: nextStatus });
    },
    [tasks, updateTask]
  );

  const getTaskById = (id: string): Task | undefined =>
    tasks.find((task) => task.id === id);

  return (
    <TasksContext.Provider
      value={{
        tasks,
        isLoading,
        error,
        clearError: () => setError(null),
        refreshTasks,
        createTask,
        updateTask,
        removeTask,
        toggleTaskStatus,
        getTaskById,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks(): TasksContextValue {
  const context = useContext(TasksContext);
  if (!context) {
    throw new Error('useTasks должен использоваться внутри TasksProvider');
  }
  return context;
}
