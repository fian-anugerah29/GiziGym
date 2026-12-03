import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import { getSetting, setSetting } from '../db/queries';
import { darkColors, lightColors, ThemeColors, ThemeMode } from './colors';

const THEME_SETTING_KEY = 'tema';

interface ThemeContextValue {
  colors: ThemeColors;
  mode: ThemeMode;
  isDark: boolean;
  setMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const db = useSQLiteContext();
  const systemColorScheme = useColorScheme();
  const [savedMode, setSavedMode] = useState<ThemeMode | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSavedTheme() {
      try {
        const stored = await getSetting(db, THEME_SETTING_KEY);
        if (isMounted && (stored === 'light' || stored === 'dark')) {
          setSavedMode(stored);
        }
      } catch (e) {
        console.error('Gagal memuat pengaturan tema:', e);
      }
    }

    loadSavedTheme();

    return () => {
      isMounted = false;
    };
  }, [db]);

  const setMode = useCallback(
    (nextMode: ThemeMode) => {
      setSavedMode(nextMode);
      setSetting(db, THEME_SETTING_KEY, nextMode).catch((e) => {
        console.error('Gagal menyimpan pengaturan tema:', e);
      });
    },
    [db]
  );

  const mode: ThemeMode =
    savedMode ?? (systemColorScheme === 'dark' ? 'dark' : 'light');
  const isDark = mode === 'dark';

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors: isDark ? darkColors : lightColors,
      mode,
      isDark,
      setMode,
    }),
    [isDark, mode, setMode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme harus digunakan di dalam ThemeProvider');
  }
  return ctx;
}
