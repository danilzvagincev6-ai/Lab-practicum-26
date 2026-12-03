import { CreateTaskInput, Task, UpdateTaskInput } from '../types/task';
import { apiRequest, ApiError, readJson, throwApiResponseError } from './client';

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isTask(value: unknown): value is Task {
  if (!isRecord(value)) {
    return false;
  }
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.subject === 'string' &&
    (value.priority === 'low' || value.priority === 'medium' || value.priority === 'high') &&
    (value.status === 'active' || value.status === 'completed') &&
    (typeof value.dueDate === 'string' || value.dueDate === null) &&
    typeof value.createdAt === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

async function readTaskResponse(response: Response, fallbackMessage: string): Promise<Task> {
  if (!response.ok) {
    return throwApiResponseError(response, fallbackMessage);
  }

  const body = await readJson(response);
  if (!isRecord(body) || !isTask(body.item)) {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
  return body.item;
}

export async function fetchTasks(token: string): Promise<Task[]> {
  const response = await apiRequest('/tasks', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    return throwApiResponseError(response, 'Не удалось загрузить задачи');
  }

  const body = await readJson(response);
  if (!isRecord(body) || !Array.isArray(body.items) || !body.items.every(isTask)) {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
  return body.items;
}

export async function createTaskRequest(
  token: string,
  input: CreateTaskInput
): Promise<Task> {
  const response = await apiRequest('/tasks', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });
  return readTaskResponse(response, 'Не удалось создать задачу');
}

export async function updateTaskRequest(
  token: string,
  id: string,
  input: UpdateTaskInput
): Promise<Task> {
  const response = await apiRequest(`/tasks/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(input),
  });
  return readTaskResponse(response, 'Не удалось сохранить задачу');
}

export async function deleteTaskRequest(token: string, id: string): Promise<void> {
  const response = await apiRequest(`/tasks/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    return throwApiResponseError(response, 'Не удалось удалить задачу');
  }
}
