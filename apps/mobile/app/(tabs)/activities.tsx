import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  NoticeBanner,
  SheetModal,
  StatTile,
  TextField,
} from "@/components/ui/Primitives";
import { ScreenShell } from "@/components/ui/ScreenShell";
import { Fonts, Radii, Spacing } from "@/constants/theme";
import { useRelapsaData } from "@/lib/data";
import { toFaDigits } from "@/lib/jalali";
import {
  ACTIVITY_OPTIONS,
  activityIcon,
  activityLabel,
  computeTodayStats,
  estimateActivityCalories,
  formatKcal,
  formatMinutes,
  formatTime,
  groupByLocalDay,
  parseIntInput,
  parseNumberInput,
} from "@/lib/protocol";
import type { Activity, ActivityType } from "@/lib/relapsaApi";
import { useAppTheme } from "@/lib/theme";

const QUICK_DURATIONS = [15, 30, 45, 60];

export default function ActivitiesScreen() {
  const { palette } = useAppTheme();
  const {
    profile,
    meals,
    activities,
    refreshing,
    error,
    refreshAll,
    createActivity,
    updateActivity,
    deleteActivity,
  } = useRelapsaData();

  const [typeFilter, setTypeFilter] = useState<ActivityType | "all">("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editing, setEditing] = useState<Activity | null>(null);
  const [activityType, setActivityType] = useState<ActivityType>("walk");
  const [durationMin, setDurationMin] = useState("30");
  const [caloriesOverride, setCaloriesOverride] = useState("");
  const [note, setNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Activity | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const today = useMemo(
    () => computeTodayStats(meals, activities),
    [meals, activities],
  );

  const filtered = useMemo(() => {
    if (typeFilter === "all") return activities;
    return activities.filter((a) => a.activity_type === typeFilter);
  }, [activities, typeFilter]);

  const grouped = useMemo(
    () => groupByLocalDay(filtered, (a) => a.performed_at),
    [filtered],
  );

  const parsedDuration = parseIntInput(durationMin);
  const estimatedKcal = useMemo(() => {
    if (!Number.isInteger(parsedDuration) || parsedDuration <= 0) return null;
    return estimateActivityCalories(
      activityType,
      parsedDuration,
      profile?.weight_kg ?? null,
    );
  }, [activityType, parsedDuration, profile?.weight_kg]);

  function openCreate() {
    setEditing(null);
    setActivityType("walk");
    setDurationMin("30");
    setCaloriesOverride("");
    setNote("");
    setFormError(null);
    setSheetOpen(true);
  }

  function openEdit(act: Activity) {
    setEditing(act);
    setActivityType(act.activity_type);
    setDurationMin(String(act.duration_min));
    setCaloriesOverride(String(Math.round(act.calories_burned)));
    setNote(act.note ?? "");
    setFormError(null);
    setSheetOpen(true);
  }

  async function onSubmit() {
    setFormError(null);
    if (!Number.isInteger(parsedDuration) || parsedDuration < 1) {
      setFormError("مدت فعالیت باید حداقل ۱ دقیقه باشد.");
      return;
    }

    const finalCalories = caloriesOverride.trim()
      ? parseNumberInput(caloriesOverride)
      : (estimatedKcal ?? 0);

    if (!Number.isFinite(finalCalories) || finalCalories < 0) {
      setFormError("کالری مصرفی باید صفر یا عددی مثبت باشد.");
      return;
    }

    setBusy(true);
    try {
      const payload = {
        activity_type: activityType,
        duration_min: parsedDuration,
        calories_burned: finalCalories,
        performed_at: editing ? editing.performed_at : new Date().toISOString(),
        note: note.trim(),
      };
      if (editing) {
        await updateActivity(editing.id, payload);
      } else {
        await createActivity(payload);
      }
      setSheetOpen(false);
    } catch (e) {
      setFormError(
        e instanceof Error ? e.message : "ذخیره فعالیت ناموفق بود.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function onConfirmDelete() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await deleteActivity(deleteTarget.id);
      setDeleteTarget(null);
    } finally {
      setDeleteBusy(false);
    }
  }

  return (
    <ScreenShell
      refreshing={refreshing}
      onRefresh={() => void refreshAll(true)}
    >
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: palette.text }]}>
            فعالیت بدنی
          </Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            ثبت تمرین و تخمین هوشمند کالری مصرفی بر اساس وزن شما
          </Text>
        </View>
        <Button label="ثبت فعالیت" icon="add" compact onPress={openCreate} />
      </View>

      {error ? <NoticeBanner tone="error" message={error} /> : null}

      <View style={styles.summaryRow}>
        <StatTile
          label="مصرفی امروز"
          value={`${formatKcal(today.caloriesOut)} کالری`}
          sub={`${toFaDigits(today.todayActivities.length)} جلسه`}
          accent
        />
        <StatTile
          label="زمان فعال امروز"
          value={formatMinutes(today.activeMinutes)}
          sub={`کل ثبت‌ها: ${toFaDigits(activities.length)}`}
        />
      </View>

      <View style={styles.filterRow}>
        <Chip
          label="همه"
          selected={typeFilter === "all"}
          onPress={() => setTypeFilter("all")}
        />
        {ACTIVITY_OPTIONS.map((opt) => (
          <Chip
            key={opt.value}
            label={opt.label}
            icon={opt.icon}
            selected={typeFilter === opt.value}
            onPress={() => setTypeFilter(opt.value)}
          />
        ))}
      </View>

      {grouped.length === 0 ? (
        <EmptyState
          icon="walk-outline"
          title="هنوز فعالیتی ثبت نشده"
          message="حتی یک پیاده‌روی ۱۵ دقیقه‌ای هم مهم است. فعالیتت را ثبت کن تا کالری مصرفی به‌صورت خودکار محاسبه شود."
          actionLabel="ثبت اولین فعالیت"
          onAction={openCreate}
        />
      ) : (
        grouped.map((group) => (
          <View key={group.dateKey} style={styles.daySection}>
            <View style={styles.dayHeader}>
              <Text style={[styles.dayHeading, { color: palette.textMuted }]}>
                {group.title}
              </Text>
              <Text style={[styles.dayTotal, { color: palette.accentText }]}>
                {formatKcal(
                  group.items.reduce((s, a) => s + a.calories_burned, 0),
                )}
                − کالری
              </Text>
            </View>

            {group.items.map((act) => (
              <Card key={act.id} style={styles.actCard}>
                <View style={styles.actTop}>
                  <View style={styles.actTitleRow}>
                    <View
                      style={[
                        styles.actIcon,
                        { backgroundColor: palette.accentBg },
                      ]}
                    >
                      <Ionicons
                        name={activityIcon(act.activity_type)}
                        size={17}
                        color={palette.accentText}
                      />
                    </View>
                    <View style={styles.actMeta}>
                      <Text style={[styles.actTitle, { color: palette.text }]}>
                        {activityLabel(act.activity_type)}
                      </Text>
                      <Text
                        style={[styles.actSub, { color: palette.textMuted }]}
                      >
                        {formatMinutes(act.duration_min)} ·{" "}
                        {formatTime(act.performed_at)}
                      </Text>
                    </View>
                  </View>
                  <Text style={[styles.actKcal, { color: palette.accentText }]}>
                    {formatKcal(act.calories_burned)}− کالری
                  </Text>
                </View>

                {act.note ? (
                  <Text style={[styles.noteText, { color: palette.textMuted }]}>
                    «{act.note}»
                  </Text>
                ) : null}

                <View
                  style={[
                    styles.cardActions,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Pressable
                    onPress={() => openEdit(act)}
                    style={styles.cardActionBtn}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="ویرایش فعالیت"
                  >
                    <Ionicons
                      name="create-outline"
                      size={16}
                      color={palette.textSecondary}
                    />
                    <Text
                      style={[
                        styles.cardActionLabel,
                        { color: palette.textSecondary },
                      ]}
                    >
                      ویرایش
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() => setDeleteTarget(act)}
                    style={styles.cardActionBtn}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="حذف فعالیت"
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={palette.danger}
                    />
                    <Text
                      style={[
                        styles.cardActionLabel,
                        { color: palette.danger },
                      ]}
                    >
                      حذف
                    </Text>
                  </Pressable>
                </View>
              </Card>
            ))}
          </View>
        ))
      )}

      <SheetModal
        visible={sheetOpen}
        onClose={() => !busy && setSheetOpen(false)}
        title={editing ? "ویرایش فعالیت" : "ثبت فعالیت جدید"}
        subtitle={
          estimatedKcal !== null
            ? `تخمین خودکار: حدود ${formatKcal(estimatedKcal)} کالری`
            : "نوع و مدت فعالیت را مشخص کنید."
        }
      >
        <View style={styles.sectionBlock}>
          <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
            نوع فعالیت
          </Text>
          <View style={styles.chipWrap}>
            {ACTIVITY_OPTIONS.map((opt) => (
              <Chip
                key={opt.value}
                label={opt.label}
                icon={opt.icon}
                selected={activityType === opt.value}
                onPress={() => setActivityType(opt.value)}
              />
            ))}
          </View>
        </View>

        <View style={styles.sectionBlock}>
          <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
            مدت زمان سریع
          </Text>
          <View style={styles.chipWrap}>
            {QUICK_DURATIONS.map((mins) => (
              <Chip
                key={mins}
                label={formatMinutes(mins)}
                selected={durationMin === String(mins)}
                onPress={() => setDurationMin(String(mins))}
              />
            ))}
          </View>
        </View>

        <TextField
          label="مدت زمان"
          value={durationMin}
          onChangeText={setDurationMin}
          placeholder="30"
          unit="دقیقه"
          keyboardType="number-pad"
          ltr
        />

        <TextField
          label="کالری مصرفی دستی (اختیاری)"
          value={caloriesOverride}
          onChangeText={setCaloriesOverride}
          placeholder={
            estimatedKcal !== null ? `خودکار: ~${estimatedKcal}` : "خودکار"
          }
          unit="کالری"
          keyboardType="decimal-pad"
          ltr
          hint="اگر خالی بماند، بر اساس وزن پروفایل و ضریب MET به‌صورت خودکار ثبت می‌شود."
        />

        <TextField
          label="یادداشت (اختیاری)"
          value={note}
          onChangeText={setNote}
          placeholder="مثلاً تمرین بالاتنه یا پیاده‌روی عصر"
        />

        {formError ? <NoticeBanner tone="error" message={formError} /> : null}

        <Button
          label={editing ? "ذخیره تغییرات" : "ثبت فعالیت"}
          onPress={onSubmit}
          busy={busy}
          icon="checkmark"
        />
      </SheetModal>

      <ConfirmDialog
        visible={!!deleteTarget}
        title="این فعالیت حذف شود؟"
        message={
          deleteTarget
            ? `${activityLabel(deleteTarget.activity_type)} به مدت ${formatMinutes(deleteTarget.duration_min)} (${formatKcal(deleteTarget.calories_burned)} کالری) از سوابق شما حذف می‌شود.`
            : ""
        }
        confirmLabel="حذف فعالیت"
        busy={deleteBusy}
        onCancel={() => !deleteBusy && setDeleteTarget(null)}
        onConfirm={onConfirmDelete}
      />
    </ScreenShell>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontFamily: Fonts.extrabold,
    fontSize: 25,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    textAlign: "right",
  },
  summaryRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  filterRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  daySection: {
    gap: Spacing.sm,
  },
  dayHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 2,
  },
  dayHeading: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
  },
  dayTotal: {
    fontFamily: Fonts.bold,
    fontSize: 12.5,
    fontVariant: ["tabular-nums"],
  },
  actCard: {
    gap: 10,
  },
  actTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  actTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  actIcon: {
    width: 38,
    height: 38,
    borderRadius: Radii.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  actMeta: {
    flex: 1,
    gap: 2,
  },
  actTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    textAlign: "right",
  },
  actSub: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    textAlign: "right",
  },
  actKcal: {
    fontFamily: Fonts.extrabold,
    fontSize: 15.5,
    fontVariant: ["tabular-nums"],
  },
  noteText: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    textAlign: "right",
  },
  cardActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 18,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  cardActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  cardActionLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 12.5,
  },
  sectionBlock: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 12.5,
    textAlign: "right",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});
