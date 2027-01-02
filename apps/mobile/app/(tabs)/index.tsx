import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BmiScaleBar } from "@/components/ui/BmiScaleBar";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  Button,
  Card,
  ConsistencyStrip,
  NoticeBanner,
  SectionHeader,
  StatTile,
  ThemeToggleButton,
} from "@/components/ui/Primitives";
import { ScreenShell } from "@/components/ui/ScreenShell";
import { WeightCheckInModal } from "@/components/ui/WeightCheckInModal";
import { Fonts, Radii, Spacing } from "@/constants/theme";
import { useRelapsaData } from "@/lib/data";
import { toFaDigits } from "@/lib/jalali";
import {
  activityIcon,
  activityLabel,
  computeConsistency,
  computeReturnStreak,
  computeTodayStats,
  formatGoalDeadline,
  formatHeaderDate,
  formatKcal,
  formatMinutes,
  formatSignedKcal,
  formatTime,
  goalLabel,
  isOffProtocolYesterday,
  localizeHint,
  mealLabel,
} from "@/lib/protocol";
import { useAppTheme } from "@/lib/theme";

export default function HomeScreen() {
  const { palette } = useAppTheme();
  const {
    profile,
    goals,
    meals,
    activities,
    progress,
    refreshing,
    error,
    refreshAll,
  } = useRelapsaData();
  const [weightModalOpen, setWeightModalOpen] = useState(false);

  const today = useMemo(
    () => computeTodayStats(meals, activities),
    [meals, activities],
  );
  const consistency = useMemo(
    () => computeConsistency(meals, activities, 7),
    [meals, activities],
  );
  const streak = useMemo(
    () => computeReturnStreak(meals, activities),
    [meals, activities],
  );
  const offYesterday = useMemo(
    () => isOffProtocolYesterday(meals, activities, profile),
    [meals, activities, profile],
  );

  const activeGoal = goals[0] ?? null;
  const primaryHint = progress?.suggestions?.[0]
    ? localizeHint(progress.suggestions[0])
    : null;
  const todayFormatted = useMemo(() => formatHeaderDate(new Date()), []);

  const nothingLoggedToday =
    today.todayMeals.length === 0 && today.todayActivities.length === 0;

  return (
    <ScreenShell
      refreshing={refreshing}
      onRefresh={() => void refreshAll(true)}
    >
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <BrandLogo variant="mark" width={36} />
          <View style={styles.brandTextCol}>
            <Text style={[styles.wordmark, { color: palette.text }]}>
              Relapsa
            </Text>
            <Text style={[styles.dateText, { color: palette.textMuted }]}>
              {todayFormatted}
            </Text>
          </View>
        </View>
        <View style={styles.topActions}>
          <ThemeToggleButton />
          <Pressable
            onPress={() => void refreshAll(true)}
            hitSlop={10}
            style={[
              styles.iconBtn,
              {
                backgroundColor: palette.surface,
                borderColor: palette.border,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="بروزرسانی اطلاعات"
          >
            <Ionicons
              name="refresh-outline"
              size={18}
              color={palette.textSecondary}
            />
          </Pressable>
        </View>
      </View>

      {error ? <NoticeBanner tone="error" message={error} /> : null}

      {profile && !profile.is_complete ? (
        <NoticeBanner
          tone="info"
          title="تکمیل پروفایل بدنی"
          message="پروفایل شما هنوز کامل نیست؛ برای محاسبه دقیق BMI و پیشنهادهای روزانه تکمیلش کنید."
          actionLabel="تکمیل پروفایل"
          onAction={() => router.push("/onboarding")}
        />
      ) : null}

      {offYesterday && nothingLoggedToday ? (
        <NoticeBanner
          tone="warning"
          title="دیروز چیزی ثبت نشد"
          message="اگر از روال خارج شدی اشکالی نداره؛ با ثبت یک وعده یا فعالیت کوتاه دوباره برگرد روی مسیر."
        />
      ) : nothingLoggedToday ? (
        <Card tone="citron" style={styles.recoveryCard}>
          <View style={styles.recoveryRow}>
            <View
              style={[
                styles.recoveryBadge,
                { backgroundColor: palette.citron },
              ]}
            >
              <Ionicons
                name="sparkles-outline"
                size={16}
                color={palette.textOnCitron}
              />
            </View>
            <View style={styles.recoveryText}>
              <Text style={[styles.recoveryTitle, { color: palette.text }]}>
                امروز هنوز موردی ثبت نکردی
              </Text>
              <Text
                style={[styles.recoveryBody, { color: palette.textSecondary }]}
              >
                با ثبت اولین وعده یا فعالیت کوتاه، گزارش امروز و پیشنهادهای
                ریلپسا فعال می‌شوند.
              </Text>
            </View>
          </View>
        </Card>
      ) : null}

      <Card tone="elevated" style={styles.heroCard}>
        <View style={styles.heroHeader}>
          <Text style={[styles.eyebrow, { color: palette.accentText }]}>
            خلاصه امروز
          </Text>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: palette.surfaceMuted,
                borderColor: palette.border,
              },
            ]}
          >
            <Text
              style={[styles.statusPillText, { color: palette.textSecondary }]}
            >
              {toFaDigits(today.todayMeals.length)} وعده ·{" "}
              {toFaDigits(today.todayActivities.length)} فعالیت
            </Text>
          </View>
        </View>

        <View style={styles.netRow}>
          <Text style={[styles.netNumber, { color: palette.text }]}>
            {formatSignedKcal(today.balance)}
          </Text>
          <Text style={[styles.netUnit, { color: palette.textMuted }]}>
            خالص کالری امروز
          </Text>
        </View>

        <View style={styles.heroStats}>
          <StatTile
            label="دریافتی"
            value={`${formatKcal(today.caloriesIn)} کالری`}
            sub={`${toFaDigits(today.todayMeals.length)} وعده`}
          />
          <StatTile
            label="مصرفی"
            value={`${formatKcal(today.caloriesOut)} کالری`}
            sub={formatMinutes(today.activeMinutes)}
            accent
          />
        </View>
      </Card>

      <View style={styles.quickRow}>
        <Button
          label="ثبت وعده"
          icon="restaurant-outline"
          onPress={() => router.push("/(tabs)/meals")}
          style={styles.flex}
        />
        <Button
          label="ثبت فعالیت"
          icon="walk-outline"
          variant="secondary"
          onPress={() => router.push("/(tabs)/activities")}
          style={styles.flex}
        />
      </View>

      <ConsistencyStrip days={consistency} streak={streak} />

      <Card style={styles.bodyCard}>
        <SectionHeader
          title="وضعیت بدن و هدف"
          action={
            <Pressable
              onPress={() => setWeightModalOpen(true)}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="ثبت وزن"
            >
              <Text style={[styles.actionLink, { color: palette.accentText }]}>
                ثبت وزن
              </Text>
            </Pressable>
          }
        />
        <View style={styles.bodyMetricsRow}>
          <View style={styles.bodyMetric}>
            <Text style={[styles.metricLabel, { color: palette.textMuted }]}>
              وزن فعلی
            </Text>
            <Text style={[styles.metricValue, { color: palette.text }]}>
              {profile?.weight_kg != null
                ? `${toFaDigits(profile.weight_kg)} کیلوگرم`
                : "ثبت نشده"}
            </Text>
          </View>
          <View style={styles.bodyMetric}>
            <Text style={[styles.metricLabel, { color: palette.textMuted }]}>
              وزن ایده‌آل
            </Text>
            <Text style={[styles.metricValue, { color: palette.text }]}>
              {profile?.ideal_weight_kg != null
                ? `${toFaDigits(profile.ideal_weight_kg)} کیلوگرم`
                : "—"}
            </Text>
          </View>
          <View style={styles.bodyMetric}>
            <Text style={[styles.metricLabel, { color: palette.textMuted }]}>
              هدف فعال
            </Text>
            <Text style={[styles.metricValue, { color: palette.accentText }]}>
              {activeGoal ? goalLabel(activeGoal.type) : "تعیین نشده"}
            </Text>
          </View>
        </View>

        {activeGoal && (activeGoal.target_value || activeGoal.deadline) ? (
          <View
            style={[styles.goalStrip, { backgroundColor: palette.surfaceMuted }]}
          >
            <Ionicons
              name="flag-outline"
              size={15}
              color={palette.accentText}
            />
            <Text
              style={[styles.goalStripText, { color: palette.textSecondary }]}
            >
              {activeGoal.target_value != null
                ? `وزن هدف: ${toFaDigits(activeGoal.target_value)} کیلوگرم`
                : "هدف فعال"}
              {activeGoal.deadline
                ? ` · مهلت: ${formatGoalDeadline(activeGoal.deadline)}`
                : ""}
            </Text>
          </View>
        ) : null}

        <BmiScaleBar
          bmi={progress?.bmi ?? profile?.bmi ?? null}
          category={progress?.bmi_category ?? profile?.bmi_category ?? null}
        />
      </Card>

      {primaryHint ? (
        <Card style={styles.hintCard}>
          <View style={styles.hintHead}>
            <Ionicons
              name="bulb-outline"
              size={17}
              color={palette.accentText}
            />
            <Text style={[styles.hintEyebrow, { color: palette.accentText }]}>
              پیشنهاد ریلپسا
            </Text>
          </View>
          <Text style={[styles.hintBody, { color: palette.text }]}>
            {primaryHint}
          </Text>
          {progress && progress.suggestions.length > 1 ? (
            <Pressable
              onPress={() => router.push("/(tabs)/progress")}
              hitSlop={8}
            >
              <Text style={[styles.hintMore, { color: palette.accentText }]}>
                مشاهده همه ({toFaDigits(progress.suggestions.length)} پیشنهاد)
              </Text>
            </Pressable>
          ) : null}
        </Card>
      ) : null}

      <Card>
        <SectionHeader
          title="ثبت‌های امروز"
          action={
            <Pressable
              onPress={() => router.push("/(tabs)/meals")}
              hitSlop={8}
            >
              <Text style={[styles.actionLink, { color: palette.accentText }]}>
                مشاهده وعده‌ها
              </Text>
            </Pressable>
          }
        />
        {today.todayMeals.length === 0 && today.todayActivities.length === 0 ? (
          <Text style={[styles.emptyInline, { color: palette.textMuted }]}>
            هنوز وعده یا فعالیتی برای امروز ثبت نشده است. از دکمه‌های بالا شروع
            کن.
          </Text>
        ) : (
          <View style={styles.logList}>
            {today.todayMeals.slice(0, 3).map((meal) => (
              <View
                key={meal.id}
                style={[styles.logRow, { borderBottomColor: palette.border }]}
              >
                <View
                  style={[
                    styles.logIcon,
                    { backgroundColor: palette.surfaceElevated },
                  ]}
                >
                  <Ionicons
                    name="restaurant-outline"
                    size={16}
                    color={palette.textSecondary}
                  />
                </View>
                <View style={styles.logMeta}>
                  <Text
                    style={[styles.logTitle, { color: palette.text }]}
                    numberOfLines={1}
                  >
                    {meal.food_items.map((f) => f.name).join("، ") ||
                      mealLabel(meal.meal_type)}
                  </Text>
                  <Text style={[styles.logSub, { color: palette.textMuted }]}>
                    {mealLabel(meal.meal_type)} · {formatTime(meal.eaten_at)}
                  </Text>
                </View>
                <Text style={[styles.logMetric, { color: palette.text }]}>
                  {formatKcal(meal.total_calories)}+ کالری
                </Text>
              </View>
            ))}
            {today.todayActivities.slice(0, 3).map((act) => (
              <View
                key={act.id}
                style={[styles.logRow, { borderBottomColor: palette.border }]}
              >
                <View
                  style={[
                    styles.logIcon,
                    { backgroundColor: palette.accentBg },
                  ]}
                >
                  <Ionicons
                    name={activityIcon(act.activity_type)}
                    size={16}
                    color={palette.accentText}
                  />
                </View>
                <View style={styles.logMeta}>
                  <Text
                    style={[styles.logTitle, { color: palette.text }]}
                    numberOfLines={1}
                  >
                    {activityLabel(act.activity_type)}
                  </Text>
                  <Text style={[styles.logSub, { color: palette.textMuted }]}>
                    {formatMinutes(act.duration_min)} ·{" "}
                    {formatTime(act.performed_at)}
                  </Text>
                </View>
                <Text
                  style={[styles.logMetric, { color: palette.accentText }]}
                >
                  {formatKcal(act.calories_burned)}− کالری
                </Text>
              </View>
            ))}
          </View>
        )}
      </Card>

      <WeightCheckInModal
        visible={weightModalOpen}
        onClose={() => setWeightModalOpen(false)}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandTextCol: {
    alignItems: "flex-start",
  },
  wordmark: {
    fontFamily: Fonts.logotype,
    fontSize: 17,
    letterSpacing: -0.3,
    lineHeight: 20,
    writingDirection: "ltr",
  },
  dateText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    marginTop: 2,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  iconBtn: {
    width: 38,
    height: 38,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLink: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  recoveryCard: {
    padding: Spacing.md,
  },
  recoveryRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  recoveryBadge: {
    width: 32,
    height: 32,
    borderRadius: Radii.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  recoveryText: {
    flex: 1,
    gap: 3,
  },
  recoveryTitle: {
    fontFamily: Fonts.bold,
    fontSize: 14.5,
    textAlign: "right",
  },
  recoveryBody: {
    fontFamily: Fonts.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: "right",
  },
  heroCard: {
    gap: Spacing.md,
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  eyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  statusPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  statusPillText: {
    fontFamily: Fonts.medium,
    fontSize: 11.5,
  },
  netRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 10,
  },
  netNumber: {
    fontFamily: Fonts.extrabold,
    fontSize: 38,
    lineHeight: 46,
    fontVariant: ["tabular-nums"],
  },
  netUnit: {
    fontFamily: Fonts.medium,
    fontSize: 13,
  },
  heroStats: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  quickRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  flex: {
    flex: 1,
  },
  bodyCard: {
    gap: Spacing.md,
  },
  bodyMetricsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  bodyMetric: {
    flex: 1,
    gap: 3,
  },
  metricLabel: {
    fontFamily: Fonts.medium,
    fontSize: 11.5,
    textAlign: "right",
  },
  metricValue: {
    fontFamily: Fonts.bold,
    fontSize: 14.5,
    textAlign: "right",
    fontVariant: ["tabular-nums"],
  },
  goalStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderRadius: Radii.sm,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  goalStripText: {
    fontFamily: Fonts.medium,
    fontSize: 12.5,
    flex: 1,
    textAlign: "right",
  },
  hintCard: {
    gap: 8,
  },
  hintHead: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  hintEyebrow: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  hintBody: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "right",
  },
  hintMore: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
    marginTop: 2,
    textAlign: "right",
  },
  emptyInline: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: "right",
  },
  logList: {
    gap: 10,
  },
  logRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  logIcon: {
    width: 34,
    height: 34,
    borderRadius: Radii.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  logMeta: {
    flex: 1,
    gap: 2,
  },
  logTitle: {
    fontFamily: Fonts.semibold,
    fontSize: 14,
    textAlign: "right",
  },
  logSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    textAlign: "right",
  },
  logMetric: {
    fontFamily: Fonts.bold,
    fontSize: 13,
    fontVariant: ["tabular-nums"],
  },
});
