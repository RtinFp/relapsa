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
  computeTodayStats,
  formatKcal,
  formatTime,
  groupByLocalDay,
  MEAL_OPTIONS,
  MEAL_PRESETS,
  mealLabel,
  parseNumberInput,
} from "@/lib/protocol";
import type { Meal, MealType } from "@/lib/relapsaApi";
import { useAppTheme } from "@/lib/theme";

type DraftFoodItem = {
  key: string;
  name: string;
  portion: string;
  calories: string;
};

function makeDraftItem(initial?: Partial<DraftFoodItem>): DraftFoodItem {
  return {
    key: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: initial?.name ?? "",
    portion: initial?.portion ?? "1",
    calories: initial?.calories ?? "",
  };
}

export default function MealsScreen() {
  const { palette } = useAppTheme();
  const {
    meals,
    activities,
    refreshing,
    error,
    refreshAll,
    createMeal,
    updateMeal,
    deleteMeal,
  } = useRelapsaData();

  const [typeFilter, setTypeFilter] = useState<MealType | "all">("all");
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [mealType, setMealType] = useState<MealType>("lunch");
  const [note, setNote] = useState("");
  const [items, setItems] = useState<DraftFoodItem[]>([makeDraftItem()]);
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Meal | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);

  const today = useMemo(
    () => computeTodayStats(meals, activities),
    [meals, activities],
  );

  const filteredMeals = useMemo(() => {
    if (typeFilter === "all") return meals;
    return meals.filter((m) => m.meal_type === typeFilter);
  }, [meals, typeFilter]);

  const grouped = useMemo(
    () => groupByLocalDay(filteredMeals, (m) => m.eaten_at),
    [filteredMeals],
  );

  const draftTotalCalories = useMemo(
    () =>
      Math.round(
        items.reduce((sum, item) => {
          const val = parseNumberInput(item.calories);
          return sum + (Number.isFinite(val) && val > 0 ? val : 0);
        }, 0),
      ),
    [items],
  );

  function openCreate() {
    setEditingMeal(null);
    setMealType("lunch");
    setNote("");
    setItems([makeDraftItem()]);
    setFormError(null);
    setSheetOpen(true);
  }

  function openEdit(meal: Meal) {
    setEditingMeal(meal);
    setMealType(meal.meal_type);
    setNote(meal.note ?? "");
    setItems(
      meal.food_items.length > 0
        ? meal.food_items.map((f) =>
            makeDraftItem({
              name: f.name,
              portion: String(f.portion),
              calories: String(f.calories),
            }),
          )
        : [makeDraftItem()],
    );
    setFormError(null);
    setSheetOpen(true);
  }

  function applyPreset(preset: (typeof MEAL_PRESETS)[number]) {
    setItems((prev) => {
      const onlyBlank =
        prev.length === 1 && !prev[0].name.trim() && !prev[0].calories.trim();
      const next = makeDraftItem({
        name: preset.name,
        portion: String(preset.portion),
        calories: String(preset.calories),
      });
      return onlyBlank ? [next] : [...prev, next];
    });
  }

  function updateItem(
    key: string,
    field: keyof DraftFoodItem,
    value: string,
  ) {
    setItems((prev) =>
      prev.map((it) => (it.key === key ? { ...it, [field]: value } : it)),
    );
  }

  function removeItem(key: string) {
    setItems((prev) =>
      prev.length > 1 ? prev.filter((it) => it.key !== key) : prev,
    );
  }

  async function onSubmitMeal() {
    setFormError(null);
    const cleaned = [];
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const name = it.name.trim();
      const portion = parseNumberInput(it.portion);
      const calories = parseNumberInput(it.calories);
      if (!name) {
        setFormError(
          `لطفاً نام ماده غذایی شماره ${toFaDigits(i + 1)} را وارد کنید.`,
        );
        return;
      }
      if (!Number.isFinite(portion) || portion <= 0) {
        setFormError(`مقدار سهم «${name}» باید عددی مثبت باشد.`);
        return;
      }
      if (!Number.isFinite(calories) || calories < 0) {
        setFormError(`کالری «${name}» باید صفر یا عددی مثبت باشد.`);
        return;
      }
      cleaned.push({ name, portion, calories });
    }

    setBusy(true);
    try {
      const payload = {
        meal_type: mealType,
        eaten_at: editingMeal ? editingMeal.eaten_at : new Date().toISOString(),
        note: note.trim(),
        food_items: cleaned,
      };
      if (editingMeal) {
        await updateMeal(editingMeal.id, payload);
      } else {
        await createMeal(payload);
      }
      setSheetOpen(false);
    } catch (e) {
      setFormError(e instanceof Error ? e.message : "ذخیره وعده ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  async function onConfirmDelete() {
    if (!deleteTarget) return;
    setDeleteBusy(true);
    try {
      await deleteMeal(deleteTarget.id);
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
          <Text style={[styles.title, { color: palette.text }]}>وعده‌ها</Text>
          <Text style={[styles.subtitle, { color: palette.textSecondary }]}>
            ثبت سریع غذاها و کالری دریافتی روزانه
          </Text>
        </View>
        <Button label="ثبت وعده" icon="add" compact onPress={openCreate} />
      </View>

      {error ? <NoticeBanner tone="error" message={error} /> : null}

      <View style={styles.summaryRow}>
        <StatTile
          label="دریافتی امروز"
          value={`${formatKcal(today.caloriesIn)} کالری`}
          sub={`${toFaDigits(today.todayMeals.length)} وعده`}
          accent
        />
        <StatTile
          label="کل وعده‌ها"
          value={toFaDigits(meals.length)}
          sub="ذخیره‌شده در حساب"
        />
      </View>

      <View style={styles.filterRow}>
        <Chip
          label="همه"
          selected={typeFilter === "all"}
          onPress={() => setTypeFilter("all")}
        />
        {MEAL_OPTIONS.map((opt) => (
          <Chip
            key={opt.value}
            label={opt.label}
            selected={typeFilter === opt.value}
            onPress={() => setTypeFilter(opt.value)}
          />
        ))}
      </View>

      {grouped.length === 0 ? (
        <EmptyState
          icon="restaurant-outline"
          title="هنوز وعده‌ای ثبت نشده"
          message="اولین وعده امروزت را ثبت کن تا کالری دریافتی و پیشنهادهای روزانه ریلپسا به‌روز شوند."
          actionLabel="ثبت اولین وعده"
          onAction={openCreate}
        />
      ) : (
        grouped.map((group) => (
          <View key={group.dateKey} style={styles.daySection}>
            <View style={styles.dayHeader}>
              <Text style={[styles.dayHeading, { color: palette.textMuted }]}>
                {group.title}
              </Text>
              <Text style={[styles.dayTotal, { color: palette.textSecondary }]}>
                {formatKcal(
                  group.items.reduce((s, m) => s + m.total_calories, 0),
                )}{" "}
                کالری
              </Text>
            </View>

            {group.items.map((meal) => (
              <Card key={meal.id} style={styles.mealCard}>
                <View style={styles.mealTop}>
                  <View style={styles.mealTitleWrap}>
                    <View
                      style={[
                        styles.catBadge,
                        { backgroundColor: palette.surfaceElevated },
                      ]}
                    >
                      <Text
                        style={[
                          styles.catBadgeText,
                          { color: palette.accentText },
                        ]}
                      >
                        {mealLabel(meal.meal_type)}
                      </Text>
                    </View>
                    <Text style={[styles.timeText, { color: palette.textMuted }]}>
                      {formatTime(meal.eaten_at)}
                    </Text>
                  </View>
                  <Text style={[styles.mealKcal, { color: palette.text }]}>
                    {formatKcal(meal.total_calories)} کالری
                  </Text>
                </View>

                <View style={styles.foodList}>
                  {meal.food_items.map((fi) => (
                    <View key={fi.id} style={styles.foodRow}>
                      <Text
                        style={[styles.foodName, { color: palette.text }]}
                        numberOfLines={1}
                      >
                        {fi.name}{" "}
                        <Text
                          style={[
                            styles.foodPortion,
                            { color: palette.textMuted },
                          ]}
                        >
                          ×{toFaDigits(fi.portion)}
                        </Text>
                      </Text>
                      <Text
                        style={[
                          styles.foodKcal,
                          { color: palette.textSecondary },
                        ]}
                      >
                        {formatKcal(fi.calories)} کالری
                      </Text>
                    </View>
                  ))}
                </View>

                {meal.note ? (
                  <Text style={[styles.noteText, { color: palette.textMuted }]}>
                    «{meal.note}»
                  </Text>
                ) : null}

                <View
                  style={[
                    styles.cardActions,
                    { borderTopColor: palette.border },
                  ]}
                >
                  <Pressable
                    onPress={() => openEdit(meal)}
                    style={styles.cardActionBtn}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="ویرایش وعده"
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
                    onPress={() => setDeleteTarget(meal)}
                    style={styles.cardActionBtn}
                    hitSlop={8}
                    accessibilityRole="button"
                    accessibilityLabel="حذف وعده"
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
        title={editingMeal ? "ویرایش وعده" : "ثبت وعده جدید"}
        subtitle={`مجموع کالری: ${formatKcal(draftTotalCalories)} کالری`}
      >
        <View style={styles.sectionBlock}>
          <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
            دسته‌بندی وعده
          </Text>
          <View style={styles.chipWrap}>
            {MEAL_OPTIONS.map((opt) => (
              <Chip
                key={opt.value}
                label={opt.label}
                selected={mealType === opt.value}
                onPress={() => setMealType(opt.value)}
              />
            ))}
          </View>
        </View>

        {!editingMeal ? (
          <View style={styles.sectionBlock}>
            <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
              افزودن سریع غذای رایج
            </Text>
            <View style={styles.chipWrap}>
              {MEAL_PRESETS.map((p) => (
                <Chip
                  key={p.name}
                  label={`${p.name} · ${toFaDigits(p.calories)}`}
                  selected={false}
                  onPress={() => applyPreset(p)}
                />
              ))}
            </View>
          </View>
        ) : null}

        <View style={styles.sectionBlock}>
          <View style={styles.itemsHeader}>
            <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
              مواد غذایی این وعده
            </Text>
            <Pressable
              onPress={() => setItems((prev) => [...prev, makeDraftItem()])}
              hitSlop={8}
            >
              <Text style={[styles.addItemLink, { color: palette.accentText }]}>
                + افزودن ردیف
              </Text>
            </Pressable>
          </View>

          {items.map((item, idx) => (
            <View
              key={item.key}
              style={[
                styles.itemEditor,
                {
                  backgroundColor: palette.surfaceMuted,
                  borderColor: palette.border,
                },
              ]}
            >
              <View style={styles.itemEditorTop}>
                <Text style={[styles.itemIdx, { color: palette.textMuted }]}>
                  ماده غذایی {toFaDigits(idx + 1)}
                </Text>
                {items.length > 1 ? (
                  <Pressable onPress={() => removeItem(item.key)} hitSlop={8}>
                    <Text
                      style={[styles.removeLink, { color: palette.danger }]}
                    >
                      حذف ردیف
                    </Text>
                  </Pressable>
                ) : null}
              </View>
              <TextField
                label="نام غذا"
                value={item.name}
                onChangeText={(v) => updateItem(item.key, "name", v)}
                placeholder="مثلاً سینه مرغ گریل و برنج"
              />
              <View style={styles.twoCol}>
                <TextField
                  label="سهم"
                  value={item.portion}
                  onChangeText={(v) => updateItem(item.key, "portion", v)}
                  placeholder="1"
                  keyboardType="decimal-pad"
                  ltr
                  style={styles.flex}
                />
                <TextField
                  label="کالری کل این ردیف"
                  value={item.calories}
                  onChangeText={(v) => updateItem(item.key, "calories", v)}
                  placeholder="380"
                  unit="کالری"
                  keyboardType="decimal-pad"
                  ltr
                  style={styles.flex}
                />
              </View>
            </View>
          ))}
          <Text style={[styles.helperText, { color: palette.textMuted }]}>
            مجموع کالری وعده از جمع عدد «کالری کل» ردیف‌ها محاسبه می‌شود.
          </Text>
        </View>

        <TextField
          label="یادداشت (اختیاری)"
          value={note}
          onChangeText={setNote}
          placeholder="مثلاً ناهار بعد از تمرین"
        />

        {formError ? <NoticeBanner tone="error" message={formError} /> : null}

        <Button
          label={editingMeal ? "ذخیره تغییرات" : "ثبت وعده"}
          onPress={onSubmitMeal}
          busy={busy}
          icon="checkmark"
        />
      </SheetModal>

      <ConfirmDialog
        visible={!!deleteTarget}
        title="این وعده حذف شود؟"
        message={
          deleteTarget
            ? `وعده ${mealLabel(deleteTarget.meal_type)} (${formatKcal(deleteTarget.total_calories)} کالری) از گزارش امروز و روند هفتگی شما حذف می‌شود.`
            : ""
        }
        confirmLabel="حذف وعده"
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
  mealCard: {
    gap: 10,
  },
  mealTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mealTitleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  catBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.pill,
  },
  catBadgeText: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
  },
  timeText: {
    fontFamily: Fonts.medium,
    fontSize: 12,
  },
  mealKcal: {
    fontFamily: Fonts.extrabold,
    fontSize: 16,
    fontVariant: ["tabular-nums"],
  },
  foodList: {
    gap: 6,
  },
  foodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  foodName: {
    fontFamily: Fonts.medium,
    fontSize: 14,
    flex: 1,
    textAlign: "right",
  },
  foodPortion: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
  },
  foodKcal: {
    fontFamily: Fonts.semibold,
    fontSize: 13,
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
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addItemLink: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },
  itemEditor: {
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: Spacing.sm,
    gap: 10,
  },
  itemEditorTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemIdx: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
  },
  removeLink: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },
  twoCol: {
    flexDirection: "row",
    gap: Spacing.sm,
  },
  flex: {
    flex: 1,
  },
  helperText: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    lineHeight: 19,
    textAlign: "right",
  },
});
