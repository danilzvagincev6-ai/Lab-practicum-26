import React, { createContext, useState, ReactNode } from 'react';
import { CreateTaskInput, Task, TaskStatus, UpdateTaskInput } from '../types/task';

export interface TasksContextValue {
  tasks: Task[];
  createTask: (input: CreateTaskInput) => void;
  updateTask: (id: string, input: UpdateTaskInput) => void;
  removeTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  getTaskById: (id: string) => Task | undefined;
}

export const TasksContext = createContext<TasksContextValue | undefined>(undefined);

const INITIAL_TASKS: Task[] = [
  {
    id: '1',
    title: 'Решить контрольные задачи',
    subject: 'Математический анализ',
    priority: 'high',
    status: 'active',
    createdAt: '2026-11-01T09:00:00.000Z',
  },
  {
    id: '2',
    title: 'Подготовить отчёт по лабораторной',
    subject: 'Программирование',
    priority: 'medium',
    status: 'active',
    createdAt: '2026-11-02T10:30:00.000Z',
  },
  {
    id: '3',
    title: 'Прочитать главу учебника',
    subject: 'История',
    priority: 'low',
    status: 'completed',
    createdAt: '2026-11-03T12:00:00.000Z',
  },
  {
    id: '4',
    title: 'Сделать презентацию',
    subject: 'Экономика',
    priority: 'medium',
    status: 'active',
    createdAt: '2026-11-04T15:45:00.000Z',
  },
];

interface TasksProviderProps {
  children: ReactNode;
}

export function TasksProvider({ children }: TasksProviderProps) {
  const [tasks, setTasks] = useState<Task[]>(INITIAL_TASKS);

  const createTask = (input: CreateTaskInput) => {
    const newTask: Task = {
      ...input,
      id: String(Date.now()),
      status: 'active',
      createdAt: new Date().toISOString(),
    };
    setTasks((prevTasks) => [newTask, ...prevTasks]);
  };

  const updateTask = (id: string, input: UpdateTaskInput) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => (task.id === id ? { ...task, ...input } : task))
    );
  };

  const removeTask = (id: string) => {
    setTasks((prevTasks) => prevTasks.filter((task) => task.id !== id));
  };

  const toggleTaskStatus = (id: string) => {
    setTasks((prevTasks) =>
      prevTasks.map((task) => {
        if (task.id !== id) {
          return task;
        }
        const nextStatus: TaskStatus = task.status === 'active' ? 'completed' : 'active';
        return { ...task, status: nextStatus };
      })
    );
  };

  const getTaskById = (id: string): Task | undefined =>
    tasks.find((task) => task.id === id);

  return (
    <TasksContext.Provider
      value={{ tasks, createTask, updateTask, removeTask, toggleTaskStatus, getTaskById }}
      >
      {children}
    </TasksContext.Provider>
  );
}