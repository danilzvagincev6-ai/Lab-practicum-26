export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export function getApiUrl(): string {
  const url = process.env.EXPO_PUBLIC_API_URL;
  if (!url) {
    throw new ApiError('Адрес сервера не настроен (EXPO_PUBLIC_API_URL)', 0);
  }
  return url.replace(/\/+$/, '');
}

export async function request(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(`${getApiUrl()}${path}`, init);
  } catch (error) {
    if (error instanceof ApiError) {
      throw error;
    }
    throw new ApiError('Нет связи с сервером. Проверьте подключение.', 0);
  }
}

export async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isUnauthorized(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Произошла неизвестная ошибка';
}

export function requireToken(token: string | null): string {
  if (!token) {
    throw new ApiError('Нет активной сессии. Войдите снова.', 401);
  }
  return token;
}

function messageForStatus(status: number): string {
  if (status === 400) {
    return 'Некорректный запрос';
  }
  if (status === 401) {
    return 'Сессия истекла. Войдите снова.';
  }
  if (status === 404) {
    return 'Не найдено';
  }
  if (status >= 500) {
    return 'Ошибка сервера. Попробуйте позже.';
  }
  return 'Не удалось выполнить запрос';
}

async function readOptionalJson(response: Response): Promise<unknown> {
  if (response.status === 204) {
    return undefined;
  }
  const text = await response.text();
  if (text.trim() === '') {
    return undefined;
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
}

interface AuthorizedRequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
}

export async function authorizedRequest(
  path: string,
  token: string,
  options: AuthorizedRequestOptions = {}
): Promise<unknown> {
  const { method = 'GET', body } = options;

  const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await request(path, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    throw new ApiError(messageForStatus(response.status), response.status);
  }
  return readOptionalJson(response);
}