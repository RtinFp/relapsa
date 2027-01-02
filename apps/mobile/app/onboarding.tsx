import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { BmiScaleBar } from "@/components/ui/BmiScaleBar";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { JalaliDateField } from "@/components/ui/JalaliDatePicker";
import {
  Button,
  Card,
  NoticeBanner,
  TextField,
  ThemeToggleButton,
} from "@/components/ui/Primitives";
import { ScreenShell } from "@/components/ui/ScreenShell";
import { Fonts, Radii, Spacing } from "@/constants/theme";
import { useRelapsaData } from "@/lib/data";
import { toFaDigits } from "@/lib/jalali";
import {
  computeBmi,
  GENDER_OPTIONS,
  GOAL_OPTIONS,
  normalizeGender,
  parseIntInput,
  parseNumberInput,
  type GenderValue,
} from "@/lib/protocol";
import type { GoalType } from "@/lib/relapsaApi";
import { useAppTheme } from "@/lib/theme";

export default function OnboardingScreen() {
  const { palette } = useAppTheme();
  const { profile, saveProfile, createGoal } = useRelapsaData();

  const [step, setStep] = useState<1 | 2>(1);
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

  const [goalType, setGoalType] = useState<GoalType>("lose_weight");
  const [targetValue, setTargetValue] = useState("");
  const [deadlineIso, setDeadlineIso] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!profile) return;
    if (!gender && profile.gender) setGender(normalizeGender(profile.gender));
    if (!age && profile.age) setAge(String(profile.age));
    if (!heightCm && profile.height_cm) setHeightCm(String(profile.height_cm));
    if (!weightKg && profile.weight_kg) setWeightKg(String(profile.weight_kg));
    if (!idealWeightKg && profile.ideal_weight_kg) {
      setIdealWeightKg(String(profile.ideal_weight_kg));
    }
  }, [profile]);

  const parsedHeight = parseNumberInput(heightCm);
  const parsedWeight = parseNumberInput(weightKg);
  const liveBmi = computeBmi(
    Number.isFinite(parsedHeight) ? parsedHeight : null,
    Number.isFinite(parsedWeight) ? parsedWeight : null,
  );

  async function onSaveStep1() {
    setError(null);
    const parsedAge = parseIntInput(age);
    const parsedIdeal = idealWeightKg.trim()
      ? parseNumberInput(idealWeightKg)
      : null;

    if (!gender) {
      setError("لطفاً جنسیت خود را انتخاب کنید.");
      return;
    }
    if (!Number.isInteger(parsedAge) || parsedAge < 10 || parsedAge > 120) {
      setError("سن باید عددی بین ۱۰ تا ۱۲۰ سال باشد.");
      return;
    }
    if (
      !Number.isFinite(parsedHeight) ||
      parsedHeight < 80 ||
      parsedHeight > 250
    ) {
      setError("قد باید بین ۸۰ تا ۲۵۰ سانتی‌متر باشد.");
      return;
    }
    if (
      !Number.isFinite(parsedWeight) ||
      parsedWeight < 25 ||
      parsedWeight > 350
    ) {
      setError("وزن باید بین ۲۵ تا ۳۵۰ کیلوگرم باشد.");
      return;
    }
    if (
      parsedIdeal !== null &&
      (!Number.isFinite(parsedIdeal) || parsedIdeal < 25 || parsedIdeal > 350)
    ) {
      setError("وزن ایده‌آل باید عددی معتبر بین ۲۵ تا ۳۵۰ کیلوگرم باشد.");
      return;
    }

    setBusy(true);
    try {
      await saveProfile({
        gender,
        age: parsedAge,
        height_cm: parsedHeight,
        weight_kg: parsedWeight,
        ideal_weight_kg: parsedIdeal,
      });
      if (parsedIdeal !== null && !targetValue) {
        setTargetValue(String(parsedIdeal));
      }
      setStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : "ذخیره پروفایل ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  async function onSaveGoal() {
    setError(null);
    const parsedTarget = targetValue.trim()
      ? parseNumberInput(targetValue)
      : null;
    if (
      parsedTarget !== null &&
      (!Number.isFinite(parsedTarget) || parsedTarget <= 0)
    ) {
      setError("مقدار هدف باید عددی مثبت باشد.");
      return;
    }

    setBusy(true);
    try {
      await createGoal({
        type: goalType,
        target_value: parsedTarget,
        deadline: deadlineIso,
      });
      router.replace("/(tabs)");
    } catch (e) {
      setError(e instanceof Error ? e.message : "ذخیره هدف ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <ScreenShell>
      <View style={styles.topBar}>
        <BrandLogo variant="mark" width={38} />
        <View style={styles.stepMeta}>
          <Text style={[styles.stepText, { color: palette.accentText }]}>
            مرحله {toFaDigits(step)} از ۲
          </Text>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: palette.surfaceElevated },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: step === 1 ? "50%" : "100%",
                  backgroundColor: palette.citron,
                },
              ]}
            />
          </View>
        </View>
        <ThemeToggleButton />
      </View>

      {step === 1 ? (
        <>
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.text }]}>
              مشخصات پایه بدن
            </Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              ریلپسا بر اساس این اطلاعات شاخص BMI و پیشنهادهای روزانه را تنظیم
              می‌کند. هر زمان بخواهی می‌تونی از بخش پروفایل ویرایشش کنی.
            </Text>
          </View>

          <Card style={styles.formCard}>
            <View style={styles.genderSection}>
              <Text style={[styles.label, { color: palette.textSecondary }]}>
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
                          borderColor: selected
                            ? palette.citron
                            : palette.border,
                        },
                      ]}
                    >
                      <Ionicons
                        name={
                          opt.value === "male"
                            ? "male-outline"
                            : "female-outline"
                        }
                        size={20}
                        color={
                          selected ? palette.textOnCitron : palette.textSecondary
                        }
                      />
                      <Text
                        style={[
                          styles.genderLabel,
                          {
                            color: selected
                              ? palette.textOnCitron
                              : palette.text,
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
                label="وزن ایده‌آل (اختیاری)"
                value={idealWeightKg}
                onChangeText={setIdealWeightKg}
                placeholder="70"
                unit="کیلوگرم"
                keyboardType="decimal-pad"
                ltr
                style={styles.flex}
              />
            </View>
          </Card>

          {liveBmi.bmi !== null ? (
            <Card tone="elevated">
              <Text style={[styles.label, { color: palette.textMuted }]}>
                محاسبه لحظه‌ای BMI
              </Text>
              <BmiScaleBar bmi={liveBmi.bmi} category={liveBmi.category} />
            </Card>
          ) : null}

          {error ? <NoticeBanner tone="error" message={error} /> : null}

          <Button
            label="ذخیره و ادامه"
            onPress={onSaveStep1}
            busy={busy}
            icon="arrow-back"
          />
        </>
      ) : (
        <>
          <View style={styles.header}>
            <Text style={[styles.title, { color: palette.text }]}>
              هدفت چیه؟
            </Text>
            <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
              انتخاب هدف اختیاریه، اما کمک می‌کنه برنامه روزانه‌ات مسیر مشخص‌تری
              داشته باشه.
            </Text>
          </View>

          <View style={styles.goalList}>
            {GOAL_OPTIONS.map((option) => {
              const selected = goalType === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setGoalType(option.value)}
                  accessibilityRole="button"
                  accessibilityLabel={option.label}
                  style={[
                    styles.goalCard,
                    {
                      backgroundColor: selected
                        ? palette.surfaceElevated
                        : palette.surface,
                      borderColor: selected
                        ? palette.accentText
                        : palette.border,
                    },
                  ]}
                >
                  <View style={styles.goalCardText}>
                    <Text
                      style={[
                        styles.goalTitle,
                        {
                          color: selected ? palette.accentText : palette.text,
                        },
                      ]}
                    >
                      {option.label}
                    </Text>
                    <Text
                      style={[
                        styles.goalHint,
                        { color: palette.textSecondary },
                      ]}
                    >
                      {option.hint}
                    </Text>
                  </View>
                  <Ionicons
                    name={selected ? "checkmark-circle" : "ellipse-outline"}
                    size={22}
                    color={selected ? palette.accentText : palette.textMuted}
                  />
                </Pressable>
              );
            })}
          </View>

          <Card style={styles.formCard}>
            <TextField
              label="وزن هدف (اختیاری)"
              value={targetValue}
              onChangeText={setTargetValue}
              placeholder="مثلاً 72"
              unit="کیلوگرم"
              keyboardType="decimal-pad"
              ltr
            />
            <JalaliDateField
              label="تاریخ هدف (اختیاری)"
              valueIso={deadlineIso}
              onChangeIso={setDeadlineIso}
            />
          </Card>

          {error ? <NoticeBanner tone="error" message={error} /> : null}

          <View style={styles.step2Actions}>
            <Button
              label="ذخیره و ورود به ریلپسا"
              onPress={onSaveGoal}
              busy={busy}
              icon="checkmark"
            />
            <Button
              label="فعلاً رد شو"
              variant="ghost"
              disabled={busy}
              onPress={() => router.replace("/(tabs)")}
            />
          </View>
        </>
      )}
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
  stepMeta: {
    flex: 1,
    maxWidth: 200,
    alignItems: "flex-start",
    gap: 6,
  },
  stepText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  progressTrack: {
    width: "100%",
    height: 5,
    borderRadius: Radii.pill,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: Radii.pill,
  },
  header: {
    gap: 6,
  },
  title: {
    fontFamily: Fonts.extrabold,
    fontSize: 25,
    textAlign: "right",
  },
  subtitle: {
    fontFamily: Fonts.regular,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "right",
  },
  formCard: {
    gap: Spacing.md,
  },
  label: {
    fontFamily: Fonts.semibold,
    fontSize: 12.5,
    textAlign: "right",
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
    minHeight: 50,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  genderLabel: {
    fontFamily: Fonts.bold,
    fontSize: 15,
  },
  twoCol: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  flex: {
    flex: 1,
  },
  goalList: {
    gap: Spacing.sm,
  },
  goalCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.md,
  },
  goalCardText: {
    flex: 1,
    gap: 3,
  },
  goalTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15.5,
    textAlign: "right",
  },
  goalHint: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    textAlign: "right",
  },
  step2Actions: {
    gap: 6,
  },
});
