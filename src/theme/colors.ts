import { TaskPriority } from '../types/task';
import { ThemeName } from '../types/theme';

export interface ThemeColors {
  background: string;
  card: string;
  text: string;
  mutedText: string;
  border: string;
  inputBackground: string;
  primary: string;
  primaryText: string;
  secondary: string;
  secondaryText: string;
  error: string;
  badgeText: string;
  priority: Record<TaskPriority, string>;
}

export const themeColors: Record<ThemeName, ThemeColors> = {
  light: {
    background: '#F5F4EF',
    card: '#FFFEFB',
    text: '#292B25',
    mutedText: '#74766E',
    border: '#E6E4DB',
    inputBackground: '#FCFBF7',
    primary: '#1A73E8',
    primaryText: '#FFFFFF',
    secondary: '#E0E0E0',
    secondaryText: '#1A1A1A',
    error: '#F44336',
    badgeText: '#FFFFFF',
    priority: {
      low: '#718B70',
      medium: '#B1844B',
      high: '#B76558',
    },
  },
  dark: {
    background: '#191B18',
    card: '#242721',
    text: '#F0F0E8',
    mutedText: '#B0B2A7',
    border: '#3A3D35',
    inputBackground: '#20231F',
    primary: '#4C8DF6',
    primaryText: '#FFFFFF',
    secondary: '#333333',
    secondaryText: '#F2F2F2',
    error: '#EF5350',
    badgeText: '#FFFFFF',
    priority: {
      low: '#68836A',
      medium: '#A77B46',
      high: '#A85D52',
    },
  },
};