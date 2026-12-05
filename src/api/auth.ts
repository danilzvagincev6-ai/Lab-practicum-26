import { ApiError, isRecord, readJson, request } from './client';

export interface LoginCredentials {
  login: string;
  password: string;
}

// Кроме id (он нужен для ключей кэша), состав user в методичке не описан.
export type AuthUser = { id: string | number } & Record<string, unknown>;

export interface LoginResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

function isAuthUser(value: unknown): value is AuthUser {
  return isRecord(value) && (typeof value.id === 'string' || typeof value.id === 'number');
}

function isLoginResponse(value: unknown): value is LoginResponse {
  return (
    isRecord(value) &&
    typeof value.accessToken === 'string' &&
    value.accessToken !== '' &&
    isAuthUser(value.user)
  );
}

export async function signIn(credentials: LoginCredentials): Promise<LoginResponse> {
  const response = await request('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError('Неверный логин или пароль', 401);
    }
    throw new ApiError('Не удалось выполнить вход. Попробуйте позже.', response.status);
  }

  const data = await readJson(response);
  if (!isLoginResponse(data)) {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
  return data;
}

export async function getCurrentUser(token: string): Promise<AuthUser> {
  const response = await request('/auth/me', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new ApiError('Сессия истекла. Войдите снова.', 401);
    }
    throw new ApiError('Не удалось получить данные пользователя', response.status);
  }

  const data = await readJson(response);
  if (!isAuthUser(data)) {
    throw new ApiError('Сервер вернул неожиданный ответ', response.status);
  }
  return data;
}