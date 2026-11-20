import { ThemeName } from '../types/theme';

interface Palette {
  background: string;
  text: string;
  card: string;
}

export const PALETTE: Record<ThemeName, Palette> = {
  light: {
    background: '#F0F0F3',
    text: '#1A1A1A',
    card: '#FFFFFF',
  },
  dark: {
    background: '#121212',
    text: '#F2F2F2',
    card: '#1E1E1E',
  },
};