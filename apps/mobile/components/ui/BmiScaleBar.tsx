import { StyleSheet, Text, View } from "react-native";

import { Fonts, Radii } from "@/constants/theme";
import { toFaDigits } from "@/lib/jalali";
import { bmiCategoryLabel, formatDecimalFa } from "@/lib/protocol";
import type { BmiCategory } from "@/lib/relapsaApi";
import { useAppTheme } from "@/lib/theme";

export function BmiScaleBar({
  bmi,
  category,
}: {
  bmi: number | null;
  category: BmiCategory | null;
}) {
  const { palette } = useAppTheme();

  const accent =
    category === "underweight"
      ? palette.info
      : category === "normal"
        ? palette.positive
        : category === "overweight"
          ? palette.warning
          : category === "obese"
            ? palette.danger
            : palette.textMuted;

  const clamped = bmi === null ? null : Math.max(14, Math.min(36, bmi));
  const markerPct =
    clamped === null ? null : ((clamped - 14) / (36 - 14)) * 100;

  return (
    <View style={styles.wrap}>
      <View style={styles.topRow}>
        <View style={styles.valueRow}>
          <Text style={[styles.bmiValue, { color: palette.text }]}>
            {formatDecimalFa(bmi, 1)}
          </Text>
          <Text style={[styles.bmiUnit, { color: palette.textMuted }]}>
            شاخص BMI
          </Text>
        </View>
        <View
          style={[
            styles.badge,
            {
              borderColor: accent,
              backgroundColor: palette.surfaceMuted,
            },
          ]}
        >
          <View style={[styles.badgeDot, { backgroundColor: accent }]} />
          <Text style={[styles.badgeText, { color: accent }]}>
            {bmiCategoryLabel(category)}
          </Text>
        </View>
      </View>

      {/* Scale reads low -> high left-to-right */}
      <View style={styles.barWrap}>
        <View style={styles.segments}>
          <View
            style={[styles.seg, { flex: 4.5, backgroundColor: palette.info }]}
          />
          <View
            style={[
              styles.seg,
              { flex: 6.5, backgroundColor: palette.positive },
            ]}
          />
          <View
            style={[styles.seg, { flex: 5, backgroundColor: palette.warning }]}
          />
          <View
            style={[styles.seg, { flex: 6, backgroundColor: palette.danger }]}
          />
        </View>
        {markerPct !== null ? (
          <View
            style={[
              styles.marker,
              {
                right: `${markerPct}%`,
                backgroundColor: palette.text,
                borderColor: palette.bg,
              },
            ]}
          />
        ) : null}
      </View>

      <View style={styles.ticks}>
        <Text style={[styles.tick, { color: palette.textMuted }]}>
          {toFaDigits("18.5")}
        </Text>
        <Text style={[styles.tick, { color: palette.textMuted }]}>
          {toFaDigits("25.0")}
        </Text>
        <Text style={[styles.tick, { color: palette.textMuted }]}>
          {toFaDigits("30.0")}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  valueRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 7,
  },
  bmiValue: {
    fontFamily: Fonts.extrabold,
    fontSize: 30,
  },
  bmiUnit: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  badgeDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  badgeText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  barWrap: {
    position: "relative",
    height: 16,
    justifyContent: "center",
  },
  segments: {
    flexDirection: "row",
    height: 7,
    borderRadius: Radii.pill,
    overflow: "hidden",
    gap: 2,
    opacity: 0.9,
  },
  seg: {
    height: "100%",
  },
  marker: {
    position: "absolute",
    width: 14,
    height: 14,
    borderRadius: 7,
    marginRight: -7,
    borderWidth: 2.5,
  },
  ticks: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  tick: {
    fontFamily: Fonts.semibold,
    fontSize: 11,
  },
});
