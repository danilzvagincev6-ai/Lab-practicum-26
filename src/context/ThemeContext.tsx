import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { ThemeName } from '../types/theme';
import { ThemeColors, themeColors } from '../theme/colors';
import { loadStoredTheme, saveTheme } from '../storage/themeStorage';

interface ThemeContextValue {
  theme: ThemeName;
  colors: ThemeColors;
  setTheme: (theme: ThemeName) => void;
  isThemeLoading: boolean;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

interface ThemeProviderProps {
  children: ReactNode;
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setThemeState] = useState<ThemeName>('light');
  const [isThemeLoading, setIsThemeLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    loadStoredTheme().then((storedTheme) => {
      if (!isMounted) {
        return;
      }
      if (storedTheme) {
        setThemeState(storedTheme);
      }
      setIsThemeLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const setTheme = (nextTheme: ThemeName) => {
    setThemeState(nextTheme);
    saveTheme(nextTheme);
  };

  const colors = themeColors[theme];

  return (
    <ThemeContext.Provider value={{ theme, colors, setTheme, isThemeLoading }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme должен использоваться внутри ThemeProvider');
  }
  return context;
}