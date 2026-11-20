import AsyncStorage from '@react-native-async-storage/async-storage';
import { ThemeName } from '../types/theme';

const THEME_STORAGE_KEY = '@campus-planner/theme';

export async function loadStoredTheme(): Promise<ThemeName | null> {
  try {
    const storedValue = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    if (storedValue === 'light' || storedValue === 'dark') {
      return storedValue;
    }
    return null;
  } catch (error) {
    return null;
  }
}

export async function saveTheme(theme: ThemeName): Promise<void> {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {

  }
}