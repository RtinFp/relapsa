import { Redirect } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

import { BrandLogo } from "@/components/ui/BrandLogo";
import { Fonts } from "@/constants/theme";
import { useAuth } from "@/lib/auth";
import { useRelapsaData } from "@/lib/data";
import { useAppTheme } from "@/lib/theme";

export default function Gate() {
  const { ready, user } = useAuth();
  const { hydrated, profile } = useRelapsaData();
  const { palette } = useAppTheme();

  if (!ready || (user && !hydrated)) {
    return (
      <View style={[styles.wrap, { backgroundColor: palette.bg }]}>
        <BrandLogo variant="mark" width={68} />
        <ActivityIndicator color={palette.accentText} style={styles.spinner} />
        <Text style={[styles.caption, { color: palette.textMuted }]}>
          در حال آماده‌سازی برنامه روزانه...
        </Text>
      </View>
    );
  }

  if (!user) {
    return <Redirect href="/(auth)/login" />;
  }

  if (profile && !profile.is_complete) {
    return <Redirect href="/onboarding" />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  spinner: {
    marginTop: 22,
  },
  caption: {
    marginTop: 12,
    fontFamily: Fonts.medium,
    fontSize: 13.5,
  },
});
