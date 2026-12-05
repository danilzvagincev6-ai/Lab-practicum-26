import { CreateTaskInput, Task, TaskPriority, TaskStatus, UpdateTaskInput } from '../types/task';
import { ApiError, authorizedRequest, isRecord } from './client';

const PRIORITIES: string[] = ['low', 'medium', 'high'];
const STATUSES: string[] = ['active', 'completed'];

function isPriority(value: unknown): value is TaskPriority {
  return typeof value === 'string' && PRIORITIES.includes(value);
}

function isStatus(value: unknown): value is TaskStatus {
  return typeof value === 'string' && STATUSES.includes(value);
}

function unexpectedResponse(): ApiError {
  return new ApiError('Сервер вернул неожиданный ответ', 200);
}

// Единственное место, где формат задачи с сервера приводится к типу Task.
// Если сервер называет поля иначе, правится только эта функция.
function parseTask(value: unknown): Task {
  if (!isRecord(value)) {
    throw unexpectedResponse();
  }
  const { id, title, subject, priority, status, createdAt, updatedAt, dueDate } = value;

  if (
    (typeof id !== 'string' && typeof id !== 'number') ||
    typeof title !== 'string' ||
    typeof subject !== 'string' ||
    !isPriority(priority) ||
    !isStatus(status) ||
    typeof createdAt !== 'string' ||
    typeof updatedAt !== 'string' ||
    (typeof dueDate !== 'string' && dueDate !== null)
  ) {
    throw unexpectedResponse();
  }

  return {
    id: String(id),
    title,
    subject,
    priority,
    status,
    createdAt,
    updatedAt,
    dueDate,
  };
}

function parseTaskList(value: unknown): Task[] {
  if (!isRecord(value) || !Array.isArray(value.items)) {
    throw unexpectedResponse();
  }
  return value.items.map(parseTask);
}

function parseTaskResponse(value: unknown): Task {
  if (!isRecord(value) || !isRecord(value.item)) {
    throw unexpectedResponse();
  }
  return parseTask(value.item);
}

export async function getTasks(token: string): Promise<Task[]> {
  return parseTaskList(await authorizedRequest('/tasks', token));
}

export async function getTaskById(id: string, token: string): Promise<Task> {
  return parseTaskResponse(await authorizedRequest(`/tasks/${encodeURIComponent(id)}`, token));
}

export async function createTask(input: CreateTaskInput, token: string): Promise<void> {
  await authorizedRequest('/tasks', token, { method: 'POST', body: input });
}

export async function updateTask(
  id: string,
  input: UpdateTaskInput,
  token: string
): Promise<void> {
  await authorizedRequest(`/tasks/${encodeURIComponent(id)}`, token, {
    method: 'PATCH',
    body: input,
  });
}

export async function deleteTask(id: string, token: string): Promise<void> {
  await authorizedRequest(`/tasks/${encodeURIComponent(id)}`, token, { method: 'DELETE' });
}