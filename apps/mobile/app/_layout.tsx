import {
  Vazirmatn_400Regular,
  Vazirmatn_500Medium,
  Vazirmatn_600SemiBold,
  Vazirmatn_700Bold,
  Vazirmatn_800ExtraBold,
} from "@expo-google-fonts/vazirmatn";
import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
  type Theme,
} from "@react-navigation/native";
import { useFonts } from "expo-font";
import { Stack, usePathname } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "react-native-reanimated";

import { Fonts } from "@/constants/theme";
import { AuthProvider } from "@/lib/auth";
import { RelapsaDataProvider } from "@/lib/data";
import { AppThemeProvider, useAppTheme } from "@/lib/theme";

export { ErrorBoundary } from "expo-router";

SplashScreen.preventAutoHideAsync();

const PAGE_TITLES: Record<string, string> = {
  "/login": "ورود",
  "/register": "ثبت‌نام",
  "/onboarding": "تکمیل پروفایل",
  "/": "خانه",
  "/meals": "وعده‌ها",
  "/activities": "فعالیت",
  "/progress": "پیشرفت",
  "/profile": "پروفایل",
};

function AppNavigator() {
  const { isDark, palette } = useAppTheme();
  const pathname = usePathname();

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.title = `${PAGE_TITLES[pathname] ?? "صفحه پیدا نشد"} | Relapsa`;
  }, [pathname]);

  const navTheme = useMemo<Theme>(() => {
    const base = isDark ? DarkTheme : DefaultTheme;
    return {
      ...base,
      colors: {
        ...base.colors,
        primary: palette.accentText,
        background: palette.bg,
        card: palette.surface,
        text: palette.text,
        border: palette.border,
        notification: palette.citron,
      },
    };
  }, [isDark, palette]);

  return (
    <ThemeProvider value={navTheme}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: palette.bg },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="onboarding" />
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    [Fonts.regular]: Vazirmatn_400Regular,
    [Fonts.medium]: Vazirmatn_500Medium,
    [Fonts.semibold]: Vazirmatn_600SemiBold,
    [Fonts.bold]: Vazirmatn_700Bold,
    [Fonts.extrabold]: Vazirmatn_800ExtraBold,
    [Fonts.logotype]: require("../assets/fonts/Relapsa-Logotype.ttf"),
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <AppThemeProvider>
        <AuthProvider>
          <RelapsaDataProvider>
            <AppNavigator />
          </RelapsaDataProvider>
        </AuthProvider>
      </AppThemeProvider>
    </SafeAreaProvider>
  );
}
