import * as SecureStore from "expo-secure-store";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { I18nManager, Platform } from "react-native";

if (Platform.OS === "web" && typeof document !== "undefined") {
  document.documentElement.dir = "rtl";
  document.documentElement.lang = "fa";
  document.title = "Relapsa — ریلپسا";
} else {
  I18nManager.allowRTL(true);
}

import {
  DarkPalette,
  LightPalette,
  type ThemePalette,
} from "@/constants/theme";

export type ThemeMode = "dark" | "light";

const STORAGE_KEY = "relapsa_theme_mode";

type AppThemeValue = {
  mode: ThemeMode;
  isDark: boolean;
  palette: ThemePalette;
  setMode: (mode: ThemeMode) => void;
  toggleMode: () => void;
};

const AppThemeContext = createContext<AppThemeValue | null>(null);

async function loadSavedMode(): Promise<ThemeMode | null> {
  try {
    const val =
      Platform.OS === "web"
        ? localStorage.getItem(STORAGE_KEY)
        : await SecureStore.getItemAsync(STORAGE_KEY);
    if (val === "light" || val === "dark") return val;
  } catch {
    // ignore storage errors
  }
  return null;
}

async function persistMode(mode: ThemeMode) {
  try {
    if (Platform.OS === "web") {
      localStorage.setItem(STORAGE_KEY, mode);
    } else {
      await SecureStore.setItemAsync(STORAGE_KEY, mode);
    }
  } catch {
    // ignore storage errors
  }
}

export function AppThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>("dark");

  useEffect(() => {
    void (async () => {
      const saved = await loadSavedMode();
      if (saved) setModeState(saved);
    })();
  }, []);

  useEffect(() => {
    if (Platform.OS === "web" && typeof document !== "undefined") {
      const p = mode === "dark" ? DarkPalette : LightPalette;
      document.documentElement.dir = "rtl";
      document.documentElement.lang = "fa";
      document.documentElement.style.backgroundColor = p.bg;
      document.body.style.backgroundColor = p.bg;
      document.body.style.color = p.text;
      document.documentElement.style.colorScheme = mode;
    }
  }, [mode]);

  const setMode = useCallback((next: ThemeMode) => {
    setModeState(next);
    void persistMode(next);
  }, []);

  const toggleMode = useCallback(() => {
    setModeState((prev) => {
      const next: ThemeMode = prev === "dark" ? "light" : "dark";
      void persistMode(next);
      return next;
    });
  }, []);

  const value = useMemo<AppThemeValue>(
    () => ({
      mode,
      isDark: mode === "dark",
      palette: mode === "dark" ? DarkPalette : LightPalette,
      setMode,
      toggleMode,
    }),
    [mode, setMode, toggleMode],
  );

  return (
    <AppThemeContext.Provider value={value}>
      {children}
    </AppThemeContext.Provider>
  );
}

export function useAppTheme() {
  const ctx = useContext(AppThemeContext);
  if (!ctx) {
    throw new Error("useAppTheme must be used inside AppThemeProvider");
  }
  return ctx;
}
