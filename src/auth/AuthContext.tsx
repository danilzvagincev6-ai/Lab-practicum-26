import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { AuthUser, LoginCredentials, getCurrentUser, signIn as requestSignIn } from '../api/auth';
import { ApiError } from '../api/client';
import { queryClient, setUnauthorizedHandler } from '../api/queryClient'; 
import { readToken, removeToken, saveToken } from './authStorage';

interface AuthContextValue {
  user: AuthUser | null;
  accessToken: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (credentials: LoginCredentials) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const storedToken = await readToken();
        if (!storedToken) {
          return;
        }
        const currentUser = await getCurrentUser(storedToken);
        if (isMounted) {
          setAccessToken(storedToken);
          setUser(currentUser);
        }
      } catch (error) {
        // Токен удаляем только при 401-ошибка сети или сервера не значит, что токен недействителен
        if (error instanceof ApiError && error.status === 401) {
          await removeToken().catch(() => undefined);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    restoreSession();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(() => {
      void signOut();
    });
    return () => {
      setUnauthorizedHandler(null);
    };
  }, []);

  const signIn = async (credentials: LoginCredentials) => {
    const response = await requestSignIn(credentials);
    await saveToken(response.accessToken);
    setAccessToken(response.accessToken);
    setUser(response.user);
  };

  const signOut = async () => {
    try {
      await removeToken();
    } catch {
      // Если удалить не удалось, сессию в памяти всё равно сбрасываем.
    } finally {
      setAccessToken(null);
      setUser(null);
      queryClient.clear();
    }
  };

  const isAuthenticated = accessToken !== null && user !== null;

  return (
    <AuthContext.Provider
      value={{ user, accessToken, isLoading, isAuthenticated, signIn, signOut }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth должен использоваться внутри AuthProvider');
  }
  return context;
}
