import { Ionicons } from "@expo/vector-icons";
import { useMemo } from "react";
import { StyleSheet, Text, View } from "react-native";

import { BmiScaleBar } from "@/components/ui/BmiScaleBar";
import {
  Card,
  ConsistencyStrip,
  NoticeBanner,
  SectionHeader,
  StatTile,
} from "@/components/ui/Primitives";
import { ScreenShell } from "@/components/ui/ScreenShell";
import { Fonts, Radii, Spacing } from "@/constants/theme";
import { useRelapsaData } from "@/lib/data";
import { toFaDigits } from "@/lib/jalali";
import {
  computeConsistency,
  computeReturnStreak,
  computeSevenDayBars,
  formatKcal,
  formatSignedKcal,
  localizeHint,
} from "@/lib/protocol";
import { useAppTheme } from "@/lib/theme";

const CHART_HEIGHT = 132;

export default function ProgressScreen() {
  const { palette } = useAppTheme();
  const { profile, meals, activities, progress, refreshing, error, refreshAll } =
    useRelapsaData();

  const consistency = useMemo(
    () => computeConsistency(meals, activities, 7),
    [meals, activities],
  );
  const streak = useMemo(
    () => computeReturnStreak(meals, activities),
    [meals, activities],
  );
  const bars = useMemo(
    () => computeSevenDayBars(meals, activities, 7),
    [meals, activities],
  );

  const maxDayKcal = useMemo(() => {
    const rawMax = bars.reduce(
      (max, d) => Math.max(max, d.caloriesIn, d.caloriesOut),
      0,
    );
    return Math.max(rawMax, 100);
  }, [bars]);

  const periodDays = progress?.period_days ?? 7;
  const weeklyIn = Math.round(progress?.calories_in ?? 0);
  const weeklyOut = Math.round(progress?.calories_out ?? 0);
  const weeklyBalance = Math.round(progress?.calorie_balance ?? 0);
  const activeDays = consistency.filter((d) => d.logged).length;

  return (
    <ScreenShell
      refreshing={refreshing}
      onRefresh={() => void refreshAll(true)}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>گزارش پیشرفت</Text>
        <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
          خلاصه {toFaDigits(periodDays)} روز گذشته از تعادل کالری، تداوم ثبت و
          پیشنهادهای شخصی
        </Text>
      </View>

      {error ? <NoticeBanner tone="error" message={error} /> : null}

      <View style={styles.gridRow}>
        <StatTile
          label="دریافتی ۷ روز"
          value={`${formatKcal(weeklyIn)} کالری`}
          sub={`${toFaDigits(progress?.meals_count ?? 0)} وعده ثبت‌شده`}
        />
        <StatTile
          label="مصرفی ۷ روز"
          value={`${formatKcal(weeklyOut)} کالری`}
          sub={`${toFaDigits(progress?.activities_count ?? 0)} فعالیت ثبت‌شده`}
          accent
        />
      </View>

      <View style={styles.gridRow}>
        <StatTile
          label="خالص ۷ روز"
          value={`${formatSignedKcal(weeklyBalance)} کالری`}
          sub="دریافتی منهای مصرفی"
        />
        <StatTile
          label="روزهای ثبت‌شده"
          value={`${toFaDigits(activeDays)} از ۷`}
          sub={
            activeDays === 0 ? "از امروز شروع کن" : "ثبت منظم در همین هفته"
          }
        />
      </View>

      <Card style={styles.chartCard}>
        <SectionHeader title="مقایسه دریافتی و مصرفی (۷ روز)" />

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: palette.barIn }]}
            />
            <Text style={[styles.legendText, { color: palette.textSecondary }]}>
              کالری دریافتی
            </Text>
          </View>
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDot, { backgroundColor: palette.barOut }]}
            />
            <Text style={[styles.legendText, { color: palette.textSecondary }]}>
              کالری مصرفی
            </Text>
          </View>
        </View>

        <View style={styles.chartPlot}>
          {bars.map((day) => {
            const inH =
              day.caloriesIn > 0
                ? Math.max(
                    6,
                    Math.round((day.caloriesIn / maxDayKcal) * CHART_HEIGHT),
                  )
                : 3;
            const outH =
              day.caloriesOut > 0
                ? Math.max(
                    6,
                    Math.round((day.caloriesOut / maxDayKcal) * CHART_HEIGHT),
                  )
                : 3;
            return (
              <View key={day.key} style={styles.barCol}>
                <View style={[styles.barsWrap, { height: CHART_HEIGHT }]}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: inH,
                        backgroundColor:
                          day.caloriesIn > 0
                            ? palette.barIn
                            : palette.surfaceElevated,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      {
                        height: outH,
                        backgroundColor:
                          day.caloriesOut > 0
                            ? palette.barOut
                            : palette.surfaceElevated,
                      },
                    ]}
                  />
                </View>
                <Text
                  style={[
                    styles.barLabel,
                    { color: palette.textMuted },
                    day.isToday && {
                      color: palette.accentText,
                      fontFamily: Fonts.bold,
                    },
                  ]}
                >
                  {day.weekday}
                </Text>
              </View>
            );
          })}
        </View>
      </Card>

      <ConsistencyStrip days={consistency} streak={streak} />

      <Card style={styles.bmiCard}>
        <SectionHeader title="وضعیت توده بدنی" />
        <BmiScaleBar
          bmi={progress?.bmi ?? profile?.bmi ?? null}
          category={progress?.bmi_category ?? profile?.bmi_category ?? null}
        />
        <View
          style={[styles.weightMetaRow, { borderTopColor: palette.border }]}
        >
          <Text style={[styles.weightMetaText, { color: palette.textSecondary }]}>
            وزن فعلی:{" "}
            <Text style={[styles.weightMetaStrong, { color: palette.text }]}>
              {profile?.weight_kg != null
                ? `${toFaDigits(profile.weight_kg)} کیلوگرم`
                : "ثبت نشده"}
            </Text>
          </Text>
          <Text style={[styles.weightMetaText, { color: palette.textSecondary }]}>
            وزن ایده‌آل:{" "}
            <Text style={[styles.weightMetaStrong, { color: palette.text }]}>
              {profile?.ideal_weight_kg != null
                ? `${toFaDigits(profile.ideal_weight_kg)} کیلوگرم`
                : "—"}
            </Text>
          </Text>
        </View>
      </Card>

      <Card style={styles.suggestionsCard}>
        <SectionHeader title="پیشنهادهای ریلپسا" />
        {progress?.suggestions && progress.suggestions.length > 0 ? (
          <View style={styles.suggestionList}>
            {progress.suggestions.map((raw, idx) => (
              <View
                key={`${idx}-${raw.slice(0, 16)}`}
                style={[
                  styles.suggestionRow,
                  {
                    backgroundColor: palette.surfaceMuted,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View
                  style={[
                    styles.suggestionIcon,
                    { backgroundColor: palette.accentBg },
                  ]}
                >
                  <Ionicons
                    name="bulb-outline"
                    size={16}
                    color={palette.accentText}
                  />
                </View>
                <Text
                  style={[styles.suggestionText, { color: palette.text }]}
                >
                  {localizeHint(raw)}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={[styles.emptyHint, { color: palette.textMuted }]}>
            با ثبت وعده‌ها و فعالیت‌های روزانه، پیشنهادهای متناسب با وضعیت شما
            اینجا نمایش داده می‌شود.
          </Text>
        )}
      </Card>
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    gap: 4,
  },
  title: {
    fontFamily: Fonts.extrabold,
    fontSize: 25,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: "right",
  },
  gridRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  chartCard: {
    gap: Spacing.md,
  },
  legendRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  chartPlot: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 6,
    paddingTop: 8,
  },
  barCol: {
    flex: 1,
    alignItems: "center",
    gap: 8,
  },
  barsWrap: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 4,
  },
  bar: {
    width: 11,
    borderRadius: 4,
  },
  barLabel: {
    fontFamily: Fonts.medium,
    fontSize: 11.5,
  },
  bmiCard: {
    gap: Spacing.md,
  },
  weightMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  weightMetaText: {
    fontFamily: Fonts.regular,
    fontSize: 13,
  },
  weightMetaStrong: {
    fontFamily: Fonts.bold,
  },
  suggestionsCard: {
    gap: 10,
  },
  suggestionList: {
    gap: 10,
  },
  suggestionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 12,
  },
  suggestionIcon: {
    width: 28,
    height: 28,
    borderRadius: Radii.pill,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  suggestionText: {
    flex: 1,
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    lineHeight: 22,
    textAlign: "right",
  },
  emptyHint: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: "right",
  },
});
