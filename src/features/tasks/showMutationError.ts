import { Alert } from 'react-native';
import { getErrorMessage, isUnauthorized } from '../../api/client';

// При 401 выход выполняется глобально (см. queryClient.ts), поэтому сообщение об ошибке для него не показываем
export function showMutationError(error: Error): void {
  if (isUnauthorized(error)) {
    return;
  }
  Alert.alert('Не удалось выполнить действие', getErrorMessage(error));
}