import { apiRequest, ApiError, readJson, throwApiResponseError } from './client';

export { ApiError } from './client';

export interface LoginCredentials {
  login: string;
  password: string;
}

export type AuthUser = Record<string, unknown>;

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isLoginResponse(value: unknown): value is LoginResponse {
  return (
    isRecord(value) &&
    typeof value.accessToken === 'string' &&
    value.accessToken !== '' &&
    isRecord(value.user)
  );
}

export async function signIn(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await apiRequest('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError('Неверный логин или пароль', 401);
    }
    return throwApiResponseError(response, 'Не удалось выполнить вход. Попробуйте позже.');
  }

  const data = await readJson(response);
  if (!isLoginResponse(data)) {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
  return data;
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
  const response = await apiRequest('/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError('Сессия истекла. Войдите снова.', 401);
    }
    return throwApiResponseError(response, 'Не удалось получить данные пользователя');
  }

  const data = await readJson(response);
  if (!isRecord(data) || !isRecord(data.user)) {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
  return data.user;
}
