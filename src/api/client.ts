export class ApiError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getApiBaseUrl(): string {
  const url = process.env.EXPO_PUBLIC_API_URL;
  if (!url) {
    throw new ApiError('Адрес сервера не настроен (EXPO_PUBLIC_API_URL)', 0);
  }
  return url.replace(/\/+$/, '');
}

export async function apiRequest(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(`${getApiBaseUrl()}${path}`, init);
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

export async function throwApiResponseError(
  response: Response,
  fallbackMessage: string
): Promise<never> {
  const body: unknown = await response.json().catch(() => null);
  const message =
    isRecord(body) && typeof body.error === 'string' && body.error.length > 0
      ? body.error
      : fallbackMessage;
  throw new ApiError(message, response.status);
}
