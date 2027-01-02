import { router, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Primitives";
import { Fonts, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/lib/theme";

export default function NotFoundScreen() {
  const { palette } = useAppTheme();
  return (
    <>
      <Stack.Screen options={{ title: "صفحه پیدا نشد", headerShown: false }} />
      <View style={[styles.container, { backgroundColor: palette.bg }]}>
        <BrandLogo variant="mark" width={54} />
        <Text style={[styles.title, { color: palette.text }]}>
          این صفحه پیدا نشد
        </Text>
        <Text style={[styles.sub, { color: palette.textSecondary }]}>
          مسیری که باز کرده‌اید در ریلپسا وجود ندارد. به صفحه اصلی برگردید.
        </Text>
        <Button
          label="بازگشت به ریلپسا"
          onPress={() => router.replace("/")}
          compact
        />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: Spacing.lg,
    gap: 12,
  },
  title: {
    fontFamily: Fonts.extrabold,
    fontSize: 21,
    marginTop: 4,
  },
  sub: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    textAlign: "center",
    maxWidth: 300,
    lineHeight: 22,
    marginBottom: 8,
  },
});
