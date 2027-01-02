import { Ionicons } from "@expo/vector-icons";
import { Link, router } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  Button,
  Card,
  NoticeBanner,
  TextField,
  ThemeToggleButton,
} from "@/components/ui/Primitives";
import { ScreenShell } from "@/components/ui/ScreenShell";
import { Fonts, Spacing } from "@/constants/theme";
import { useAuth } from "@/lib/auth";
import { useAppTheme } from "@/lib/theme";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const { palette } = useAppTheme();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit() {
    const trimmed = email.trim();
    if (!trimmed || !trimmed.includes("@")) {
      setError("لطفاً یک ایمیل معتبر وارد کنید.");
      return;
    }
    if (!password) {
      setError("لطفاً رمز عبور را وارد کنید.");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await signIn(trimmed, password);
      router.replace("/");
    } catch (e) {
      setError(e instanceof Error ? e.message : "ورود ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScreenShell centered>
      <View style={styles.heroRow}>
        <View style={styles.heroBrand}>
          <BrandLogo variant="horizontal" width={196} />
          <Text style={[styles.tagline, { color: palette.textSecondary }]}>
            حتی اگر از روال خارج شدی، ثبت کن و دوباره برگرد.
          </Text>
        </View>
        <ThemeToggleButton />
      </View>

      <Card style={styles.formCard}>
        <View style={styles.cardHeading}>
          <Text style={[styles.eyebrow, { color: palette.accentText }]}>
            ورود به حساب
          </Text>
          <Text style={[styles.title, { color: palette.text }]}>
            ادامه ثبت روزانه در ریلپسا
          </Text>
        </View>

        <TextField
          label="ایمیل"
          value={email}
          onChangeText={setEmail}
          placeholder="you@relapsa.test"
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          textContentType="emailAddress"
          ltr
        />

        <TextField
          label="رمز عبور"
          value={password}
          onChangeText={setPassword}
          placeholder="رمز عبور شما"
          autoCapitalize="none"
          secureTextEntry={!showPassword}
          textContentType="password"
          ltr
          onSubmitEditing={onSubmit}
          rightAccessory={
            <Pressable
              onPress={() => setShowPassword((v) => !v)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel={
                showPassword ? "مخفی کردن رمز عبور" : "نمایش رمز عبور"
              }
            >
              <Ionicons
                name={showPassword ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={palette.textMuted}
              />
            </Pressable>
          }
        />

        {error ? <NoticeBanner tone="error" message={error} /> : null}

        <Button
          label="ورود"
          onPress={onSubmit}
          busy={busy}
          icon="arrow-back"
          style={styles.submitBtn}
        />
      </Card>

      <View style={styles.footerRow}>
        <Text style={[styles.footerText, { color: palette.textSecondary }]}>
          حساب کاربری نداری؟
        </Text>
        <Link href="/(auth)/register" asChild>
          <Pressable hitSlop={8}>
            <Text style={[styles.footerLink, { color: palette.accentText }]}>
              ثبت‌نام در ریلپسا
            </Text>
          </Pressable>
        </Link>
      </View>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  heroRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  heroBrand: {
    flex: 1,
    alignItems: "flex-start",
    gap: 8,
  },
  tagline: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "right",
  },
  formCard: {
    gap: Spacing.md,
    padding: Spacing.lg,
  },
  cardHeading: {
    gap: 4,
  },
  eyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 12,
    textAlign: "right",
  },
  title: {
    fontFamily: Fonts.extrabold,
    fontSize: 21,
    textAlign: "right",
  },
  submitBtn: {
    marginTop: 4,
  },
  footerRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
    marginTop: 4,
  },
  footerText: {
    fontFamily: Fonts.regular,
    fontSize: 14,
  },
  footerLink: {
    fontFamily: Fonts.bold,
    fontSize: 14,
    textDecorationLine: "underline",
  },
});
