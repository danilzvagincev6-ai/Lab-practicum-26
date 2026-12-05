import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { ApiError, isUnauthorized } from './client';

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null): void {
  unauthorizedHandler = handler;
}

// Выход выполняется только при 401. Ошибки сети, 400 и 500 просто показываются.
function handleError(error: unknown): void {
  if (isUnauthorized(error)) {
    unauthorizedHandler?.();
  }
}

// QueryClient создаётся один раз при загрузке модуля, а не внутри компонента,
// чтобы не сбрасывать кэш при каждом рендере.
export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleError }),
  mutationCache: new MutationCache({ onError: handleError }),
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000,
      retry: (failureCount, error) => {
        if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
          return false;
        }
        return failureCount < 1;
      },
    },
  },
});