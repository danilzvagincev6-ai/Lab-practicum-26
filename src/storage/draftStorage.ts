import AsyncStorage from '@react-native-async-storage/async-storage';
import { TaskFormValues } from '../types/task';

const DRAFT_STORAGE_KEY = '@campus-planner/new-task-draft';

export async function loadDraft(): Promise<TaskFormValues | null> {
  try {
    const storedValue = await AsyncStorage.getItem(DRAFT_STORAGE_KEY);
    if (!storedValue) {
      return null;
    }
    return JSON.parse(storedValue) as TaskFormValues;
  } catch (error) {
    return null;
  }
}

export async function saveDraft(draft: TaskFormValues): Promise<void> {
  try {
    await AsyncStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
  } catch (error) {
    // Черновик не критичен для работы приложения — молча игнорируем ошибку записи.
  }
}

export async function clearDraft(): Promise<void> {
  try {
    await AsyncStorage.removeItem(DRAFT_STORAGE_KEY);
  } catch (error) {
    // Если удаление не удалось, черновик просто останется до следующей попытки.
  }
}