import type { ReactNode } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
  type ViewStyle,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Layout, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/lib/theme";

type ScreenShellProps = {
  children: ReactNode;
  scroll?: boolean;
  refreshing?: boolean;
  onRefresh?: () => void;
  contentStyle?: ViewStyle;
  centered?: boolean;
};

export function ScreenShell({
  children,
  scroll = true,
  refreshing = false,
  onRefresh,
  contentStyle,
  centered = false,
}: ScreenShellProps) {
  const { palette } = useAppTheme();

  const body = scroll ? (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={[
        styles.scrollContent,
        centered && styles.centeredContent,
        contentStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={palette.accentText}
            colors={[palette.citron]}
            progressBackgroundColor={palette.surface}
          />
        ) : undefined
      }
    >
      <View style={styles.inner}>{children}</View>
    </ScrollView>
  ) : (
    <View style={[styles.flex, styles.staticWrap, contentStyle]}>
      <View style={[styles.inner, styles.flex]}>{children}</View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: palette.bg }]}
      edges={["top", "left", "right"]}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        {body}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xxl,
    alignItems: "center",
  },
  centeredContent: {
    justifyContent: "center",
  },
  staticWrap: {
    paddingHorizontal: Spacing.md,
    alignItems: "center",
  },
  inner: {
    width: "100%",
    maxWidth: Layout.maxContentWidth,
    gap: Spacing.md,
  },
});
