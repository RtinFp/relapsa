import { Image, StyleSheet, View } from "react-native";

import { useAppTheme } from "@/lib/theme";

type BrandLogoProps = {
  variant?: "horizontal" | "stacked" | "mark";
  tone?: "auto" | "citron" | "ink";
  width?: number;
};

const ASPECT = {
  horizontal: 3200 / 602,
  stacked: 2048 / 1398,
  mark: 2048 / 1323,
} as const;

/**
 * Renders official Relapsa brand lockups from assets/brand/.
 * Follows Start-here.html rules:
 * - Dark surfaces: Citron R + Ivory lettering.
 * - Light surfaces (Ivory): all-ink logo.
 * - Below 140 px wide: switches horizontal lockup to standalone Track-R mark.
 */
export function BrandLogo({
  variant = "horizontal",
  tone = "auto",
  width = 180,
}: BrandLogoProps) {
  const { isDark } = useAppTheme();
  const effectiveTone = tone === "auto" ? (isDark ? "citron" : "ink") : tone;
  const effectiveVariant =
    variant === "horizontal" && width < 140 ? "mark" : variant;

  const source =
    effectiveVariant === "horizontal"
      ? effectiveTone === "ink"
        ? require("../../assets/brand/relapsa-horizontal-ink.png")
        : require("../../assets/brand/relapsa-horizontal-citron-ivory.png")
      : effectiveVariant === "stacked"
        ? require("../../assets/brand/relapsa-stacked-citron-ivory.png")
        : effectiveTone === "ink"
          ? require("../../assets/brand/relapsa-mark-ink.png")
          : require("../../assets/brand/relapsa-mark-citron.png");

  const height = Math.round(width / ASPECT[effectiveVariant]);
  const clearSpace = Math.max(4, Math.round(height * 0.14));

  return (
    <View style={[styles.wrap, { padding: clearSpace }]}>
      <Image
        source={source}
        style={{ width, height }}
        resizeMode="contain"
        accessibilityLabel="Relapsa"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    justifyContent: "center",
    alignItems: "center",
  },
});
