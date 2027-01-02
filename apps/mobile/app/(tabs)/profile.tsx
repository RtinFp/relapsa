import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BmiScaleBar } from "@/components/ui/BmiScaleBar";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { JalaliDateField } from "@/components/ui/JalaliDatePicker";
import {
  Button,
  Card,
  Chip,
  EmptyState,
  NoticeBanner,
  SectionHeader,
  SheetModal,
  TextField,
} from "@/components/ui/Primitives";
import { ScreenShell } from "@/components/ui/ScreenShell";
import { Fonts, Radii, Spacing } from "@/constants/theme";
import { useAuth } from "@/lib/auth";
import { useRelapsaData } from "@/lib/data";
import { formatJalaliMonthYear, toFaDigits } from "@/lib/jalali";
import {
  formatGoalDeadline,
  GENDER_OPTIONS,
  genderLabel,
  GOAL_OPTIONS,
  goalLabel,
  normalizeGender,
  parseIntInput,
  parseNumberInput,
  type GenderValue,
} from "@/lib/protocol";
import type { Goal, GoalType } from "@/lib/relapsaApi";
import { useAppTheme } from "@/lib/theme";

export default function ProfileScreen() {
  const { palette, mode, setMode } = useAppTheme();
  const { user, signOut } = useAuth();
  const {
    profile,
    goals,
    refreshing,
    error,
    refreshAll,
    saveProfile,
    createGoal,
    updateGoal,
    deleteGoal,
  } = useRelapsaData();

  const [gender, setGender] = useState<GenderValue | "">(
    normalizeGender(profile?.gender),
  );
  const [age, setAge] = useState(profile?.age ? String(profile.age) : "");
  const [heightCm, setHeightCm] = useState(
    profile?.height_cm ? String(profile.height_cm) : "",
  );
  const [weightKg, setWeightKg] = useState(
    profile?.weight_kg ? String(profile.weight_kg) : "",
  );
  const [idealWeightKg, setIdealWeightKg] = useState(
    profile?.ideal_weight_kg ? String(profile.ideal_weight_kg) : "",
  );
  const [profileBusy, setProfileBusy] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  const [goalSheetOpen, setGoalSheetOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [goalType, setGoalType] = useState<GoalType>("lose_weight");
  const [targetValue, setTargetValue] = useState("");
  const [deadlineIso, setDeadlineIso] = useState<string | null>(null);
  const [goalBusy, setGoalBusy] = useState(false);
  const [goalError, setGoalError] = useState<string | null>(null);

  const [deleteGoalTarget, setDeleteGoalTarget] = useState<Goal | null>(null);
  const [deleteGoalBusy, setDeleteGoalBusy] = useState(false);

  useEffect(() => {
    if (!profile) return;
    setGender(normalizeGender(profile.gender));
    setAge(profile.age ? String(profile.age) : "");
    setHeightCm(profile.height_cm ? String(profile.height_cm) : "");
    setWeightKg(profile.weight_kg ? String(profile.weight_kg) : "");
    setIdealWeightKg(
      profile.ideal_weight_kg ? String(profile.ideal_weight_kg) : "",
    );
  }, [profile]);

  const idealWeightValue = profile?.ideal_weight_kg ?? null;
  const weightGap =
    profile?.weight_kg != null && idealWeightValue != null
      ? Number((profile.weight_kg - idealWeightValue).toFixed(1))
      : null;

  async function onSaveProfile() {
    setProfileError(null);
    setProfileSaved(false);
    const parsedAge = age.trim() ? parseIntInput(age) : null;
    const parsedHeight = heightCm.trim() ? parseNumberInput(heightCm) : null;
    const parsedWeight = weightKg.trim() ? parseNumberInput(weightKg) : null;
    const parsedIdeal = idealWeightKg.trim()
      ? parseNumberInput(idealWeightKg)
      : null;

    if (!gender) {
      setProfileError("لطفاً جنسیت را انتخاب کنید.");
      return;
    }
    if (
      parsedAge !== null &&
      (!Number.isInteger(parsedAge) || parsedAge < 10 || parsedAge > 120)
    ) {
      setProfileError("سن باید عددی بین ۱۰ تا ۱۲۰ سال باشد.");
      return;
    }
    if (
      parsedHeight !== null &&
      (!Number.isFinite(parsedHeight) || parsedHeight < 80 || parsedHeight > 250)
    ) {
      setProfileError("قد باید بین ۸۰ تا ۲۵۰ سانتی‌متر باشد.");
      return;
    }
    if (
      parsedWeight !== null &&
      (!Number.isFinite(parsedWeight) || parsedWeight < 25 || parsedWeight > 350)
    ) {
      setProfileError("وزن فعلی باید بین ۲۵ تا ۳۵۰ کیلوگرم باشد.");
      return;
    }
    if (
      parsedIdeal !== null &&
      (!Number.isFinite(parsedIdeal) || parsedIdeal < 25 || parsedIdeal > 350)
    ) {
      setProfileError("وزن ایده‌آل باید بین ۲۵ تا ۳۵۰ کیلوگرم باشد.");
      return;
    }

    setProfileBusy(true);
    try {
      await saveProfile({
        gender,
        age: parsedAge,
        height_cm: parsedHeight,
        weight_kg: parsedWeight,
        ideal_weight_kg: parsedIdeal,
      });
      setProfileSaved(true);
    } catch (e) {
      setProfileError(
        e instanceof Error ? e.message : "ذخیره تغییرات ناموفق بود.",
      );
    } finally {
      setProfileBusy(false);
    }
  }

  function openNewGoal() {
    setEditingGoal(null);
    setGoalType("lose_weight");
    setTargetValue(
      profile?.ideal_weight_kg ? String(profile.ideal_weight_kg) : "",
    );
    setDeadlineIso(null);
    setGoalError(null);
    setGoalSheetOpen(true);
  }

  function openEditGoal(goal: Goal) {
    setEditingGoal(goal);
    setGoalType(goal.type);
    setTargetValue(goal.target_value != null ? String(goal.target_value) : "");
    setDeadlineIso(goal.deadline ?? null);
    setGoalError(null);
    setGoalSheetOpen(true);
  }

  async function onSaveGoal() {
    setGoalError(null);
    const parsedTarget = targetValue.trim()
      ? parseNumberInput(targetValue)
      : null;
    if (
      parsedTarget !== null &&
      (!Number.isFinite(parsedTarget) || parsedTarget <= 0)
    ) {
      setGoalError("وزن هدف باید عددی مثبت باشد.");
      return;
    }

    setGoalBusy(true);
    try {
      const payload = {
        type: goalType,
        target_value: parsedTarget,
        deadline: deadlineIso,
      };
      if (editingGoal) {
        await updateGoal(editingGoal.id, payload);
      } else {
        await createGoal(payload);
      }
      setGoalSheetOpen(false);
    } catch (e) {
      setGoalError(e instanceof Error ? e.message : "ذخیره هدف ناموفق بود.");
    } finally {
      setGoalBusy(false);
    }
  }

  async function onConfirmDeleteGoal() {
    if (!deleteGoalTarget) return;
    setDeleteGoalBusy(true);
    try {
      await deleteGoal(deleteGoalTarget.id);
      setDeleteGoalTarget(null);
    } finally {
      setDeleteGoalBusy(false);
    }
  }

  async function onLogout() {
    await signOut();
    router.replace("/(auth)/login");
  }

  const memberSince = user?.created_at
    ? formatJalaliMonthYear(user.created_at)
    : "";
  const resolvedGender = genderLabel(profile?.gender);

  return (
    <ScreenShell
      refreshing={refreshing}
      onRefresh={() => void refreshAll(true)}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: palette.text }]}>پروفایل</Text>
        <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
          مشخصات بدنی، اهداف و ظاهر برنامه
        </Text>
      </View>

      {error ? <NoticeBanner tone="error" message={error} /> : null}

      <Card tone="elevated" style={styles.accountCard}>
        <View style={styles.accountRow}>
          <BrandLogo variant="mark" width={44} />
          <View style={styles.accountMeta}>
            <Text
              style={[styles.emailText, { color: palette.text }]}
              numberOfLines={1}
            >
              {user?.email ?? "—"}
            </Text>
            <Text style={[styles.memberText, { color: palette.textMuted }]}>
              {memberSince ? `عضویت در ریلپسا از ${memberSince}` : "کاربر ریلپسا"}
              {resolvedGender ? ` · ${resolvedGender}` : ""}
            </Text>
          </View>
        </View>

        <BmiScaleBar
          bmi={profile?.bmi ?? null}
          category={profile?.bmi_category ?? null}
        />

        {weightGap !== null && idealWeightValue !== null ? (
          <Text style={[styles.gapText, { color: palette.textSecondary }]}>
            {weightGap === 0
              ? "در حال حاضر دقیقاً در وزن ایده‌آل خود هستید."
              : weightGap > 0
                ? `${toFaDigits(weightGap)} کیلوگرم تا رسیدن به وزن ایده‌آل (${toFaDigits(idealWeightValue)} کیلوگرم)`
                : `${toFaDigits(Math.abs(weightGap))} کیلوگرم کمتر از وزن ایده‌آل (${toFaDigits(idealWeightValue)} کیلوگرم)`}
          </Text>
        ) : null}
      </Card>

      <Card style={styles.appearanceCard}>
        <SectionHeader title="ظاهر برنامه" />
        <View
          style={[
            styles.modeTrack,
            {
              backgroundColor: palette.surfaceMuted,
              borderColor: palette.border,
            },
          ]}
        >
          <Pressable
            onPress={() => setMode("dark")}
            accessibilityRole="button"
            accessibilityLabel="حالت تیره"
            style={[
              styles.modeBtn,
              mode === "dark" && { backgroundColor: palette.citron },
            ]}
          >
            <Ionicons
              name="moon-outline"
              size={16}
              color={
                mode === "dark" ? palette.textOnCitron : palette.textSecondary
              }
            />
            <Text
              style={[
                styles.modeBtnText,
                {
                  color:
                    mode === "dark"
                      ? palette.textOnCitron
                      : palette.textSecondary,
                },
              ]}
            >
              حالت تیره
            </Text>
          </Pressable>

          <Pressable
            onPress={() => setMode("light")}
            accessibilityRole="button"
            accessibilityLabel="حالت روشن"
            style={[
              styles.modeBtn,
              mode === "light" && { backgroundColor: palette.citron },
            ]}
          >
            <Ionicons
              name="sunny-outline"
              size={16}
              color={
                mode === "light" ? palette.textOnCitron : palette.textSecondary
              }
            />
            <Text
              style={[
                styles.modeBtnText,
                {
                  color:
                    mode === "light"
                      ? palette.textOnCitron
                      : palette.textSecondary,
                },
              ]}
            >
              حالت روشن
            </Text>
          </Pressable>
        </View>
      </Card>

      <Card style={styles.sectionCard}>
        <SectionHeader title="مشخصات بدنی" />

        <View style={styles.genderSection}>
          <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
            جنسیت
          </Text>
          <View style={styles.genderRow}>
            {GENDER_OPTIONS.map((opt) => {
              const selected = gender === opt.value;
              return (
                <Pressable
                  key={opt.value}
                  onPress={() => setGender(opt.value)}
                  accessibilityRole="button"
                  accessibilityLabel={opt.label}
                  style={[
                    styles.genderCard,
                    {
                      backgroundColor: selected
                        ? palette.citron
                        : palette.surfaceMuted,
                      borderColor: selected ? palette.citron : palette.border,
                    },
                  ]}
                >
                  <Ionicons
                    name={
                      opt.value === "male" ? "male-outline" : "female-outline"
                    }
                    size={18}
                    color={
                      selected ? palette.textOnCitron : palette.textSecondary
                    }
                  />
                  <Text
                    style={[
                      styles.genderLabel,
                      {
                        color: selected ? palette.textOnCitron : palette.text,
                      },
                    ]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        <View style={styles.twoCol}>
          <TextField
            label="سن"
            value={age}
            onChangeText={setAge}
            placeholder="23"
            unit="سال"
            keyboardType="number-pad"
            ltr
            style={styles.flex}
          />
          <TextField
            label="قد"
            value={heightCm}
            onChangeText={setHeightCm}
            placeholder="176"
            unit="سانتی‌متر"
            keyboardType="decimal-pad"
            ltr
            style={styles.flex}
          />
        </View>

        <View style={styles.twoCol}>
          <TextField
            label="وزن فعلی"
            value={weightKg}
            onChangeText={setWeightKg}
            placeholder="74.5"
            unit="کیلوگرم"
            keyboardType="decimal-pad"
            ltr
            style={styles.flex}
          />
          <TextField
            label="وزن ایده‌آل"
            value={idealWeightKg}
            onChangeText={setIdealWeightKg}
            placeholder="70"
            unit="کیلوگرم"
            keyboardType="decimal-pad"
            ltr
            style={styles.flex}
          />
        </View>

        {profileError ? (
          <NoticeBanner tone="error" message={profileError} />
        ) : null}
        {profileSaved ? (
          <NoticeBanner
            tone="success"
            message="مشخصات بدنی با موفقیت ذخیره و شاخص BMI به‌روزرسانی شد."
          />
        ) : null}

        <Button
          label="ذخیره مشخصات"
          onPress={onSaveProfile}
          busy={profileBusy}
          icon="checkmark"
        />
      </Card>

      <Card style={styles.sectionCard}>
        <SectionHeader
          title="اهداف من"
          action={
            <Pressable
              onPress={openNewGoal}
              hitSlop={8}
              accessibilityRole="button"
              accessibilityLabel="هدف جدید"
            >
              <Text style={[styles.actionLink, { color: palette.accentText }]}>
                + هدف جدید
              </Text>
            </Pressable>
          }
        />

        {goals.length === 0 ? (
          <EmptyState
            icon="flag-outline"
            title="هنوز هدفی ثبت نشده"
            message="یک هدف مشخص اضافه کن تا روند هفتگی و پیشنهادهای ریلپسا دقیق‌تر شوند."
            actionLabel="افزودن هدف"
            onAction={openNewGoal}
          />
        ) : (
          <View style={styles.goalList}>
            {goals.map((goal) => (
              <View
                key={goal.id}
                style={[
                  styles.goalRow,
                  {
                    backgroundColor: palette.surfaceMuted,
                    borderColor: palette.border,
                  },
                ]}
              >
                <View style={styles.goalMeta}>
                  <Text style={[styles.goalTitle, { color: palette.text }]}>
                    {goalLabel(goal.type)}
                  </Text>
                  <Text
                    style={[styles.goalSub, { color: palette.textSecondary }]}
                  >
                    {goal.target_value != null
                      ? `وزن هدف: ${toFaDigits(goal.target_value)} کیلوگرم`
                      : "بدون عدد هدف"}
                    {goal.deadline
                      ? ` · تا ${formatGoalDeadline(goal.deadline)}`
                      : ""}
                  </Text>
                </View>
                <View style={styles.goalActions}>
                  <Pressable
                    onPress={() => openEditGoal(goal)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="ویرایش هدف"
                  >
                    <Ionicons
                      name="create-outline"
                      size={18}
                      color={palette.textSecondary}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() => setDeleteGoalTarget(goal)}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="حذف هدف"
                  >
                    <Ionicons
                      name="trash-outline"
                      size={18}
                      color={palette.danger}
                    />
                  </Pressable>
                </View>
              </View>
            ))}
          </View>
        )}
      </Card>

      <Button
        label="خروج از حساب"
        variant="danger"
        icon="log-out-outline"
        onPress={onLogout}
      />

      <SheetModal
        visible={goalSheetOpen}
        onClose={() => !goalBusy && setGoalSheetOpen(false)}
        title={editingGoal ? "ویرایش هدف" : "افزودن هدف جدید"}
        subtitle="نوع هدف، وزن مورد نظر و تاریخ دلخواه را با تقویم شمسی انتخاب کنید."
      >
        <View style={styles.fieldGroup}>
          <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
            نوع هدف
          </Text>
          <View style={styles.chipWrap}>
            {GOAL_OPTIONS.map((opt) => (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={goalType === opt.value}
                onPress={() => setGoalType(opt.value)}
              />
            ))}
          </View>
        </View>

        <TextField
          label="وزن هدف (اختیاری)"
          value={targetValue}
          onChangeText={setTargetValue}
          placeholder="مثلاً 70"
          unit="کیلوگرم"
          keyboardType="decimal-pad"
          ltr
        />

        <JalaliDateField
          label="تاریخ هدف (اختیاری)"
          valueIso={deadlineIso}
          onChangeIso={setDeadlineIso}
        />

        {goalError ? <NoticeBanner tone="error" message={goalError} /> : null}

        <Button
          label={editingGoal ? "ذخیره تغییرات" : "ثبت هدف"}
          onPress={onSaveGoal}
          busy={goalBusy}
          icon="checkmark"
        />
      </SheetModal>

      <ConfirmDialog
        visible={!!deleteGoalTarget}
        title="این هدف حذف شود؟"
        message={
          deleteGoalTarget
            ? `هدف «${goalLabel(deleteGoalTarget.type)}» از حساب شما حذف خواهد شد.`
            : ""
        }
        confirmLabel="حذف هدف"
        busy={deleteGoalBusy}
        onCancel={() => !deleteGoalBusy && setDeleteGoalTarget(null)}
        onConfirm={onConfirmDeleteGoal}
      />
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
    textAlign: "right",
  },
  actionLink: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  accountCard: {
    gap: Spacing.md,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  accountMeta: {
    flex: 1,
    gap: 2,
  },
  emailText: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    textAlign: "right",
    writingDirection: "ltr",
  },
  memberText: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    textAlign: "right",
  },
  gapText: {
    fontFamily: Fonts.medium,
    fontSize: 13,
    textAlign: "right",
  },
  appearanceCard: {
    gap: Spacing.sm,
  },
  modeTrack: {
    flexDirection: "row",
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 4,
    gap: 6,
  },
  modeBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 42,
    borderRadius: Radii.sm,
  },
  modeBtnText: {
    fontFamily: Fonts.bold,
    fontSize: 13.5,
  },
  sectionCard: {
    gap: Spacing.md,
  },
  genderSection: {
    gap: 8,
  },
  genderRow: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  genderCard: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    minHeight: 48,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  genderLabel: {
    fontFamily: Fonts.bold,
    fontSize: 14.5,
  },
  fieldGroup: {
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
  twoCol: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  flex: {
    flex: 1,
  },
  goalList: {
    gap: 10,
  },
  goalRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 12,
  },
  goalMeta: {
    flex: 1,
    gap: 3,
  },
  goalTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    textAlign: "right",
  },
  goalSub: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    textAlign: "right",
  },
  goalActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
});
