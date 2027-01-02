import {
  dateToJalali,
  formatJalaliShort,
  formatJalaliFull,
  getIranianWeekdayIndex,
  JALALI_MONTHS,
  PERSIAN_WEEKDAYS_FULL,
  PERSIAN_WEEKDAYS_SHORT,
  toEnDigits,
  toFaDigits,
} from "./jalali";
import type {
  Activity,
  ActivityType,
  BmiCategory,
  GoalType,
  HealthProfile,
  Meal,
  MealType,
} from "./relapsaApi";

export type GenderValue = "male" | "female";

export const GENDER_OPTIONS: { value: GenderValue; label: string }[] = [
  { value: "male", label: "مرد" },
  { value: "female", label: "زن" },
];

export function normalizeGender(raw: string | null | undefined): GenderValue | "" {
  const v = (raw ?? "").trim().toLowerCase();
  if (v === "male" || v === "مرد") return "male";
  if (v === "female" || v === "زن") return "female";
  return "";
}

export function genderLabel(raw: string | null | undefined): string {
  const g = normalizeGender(raw);
  if (g === "male") return "مرد";
  if (g === "female") return "زن";
  return "";
}

export function formatMinutes(minutes: number | null | undefined): string {
  const n = Math.max(0, Math.round(minutes ?? 0));
  return `${toFaDigits(n)} دقیقه`;
}

const ACTIVITY_MET: Record<ActivityType, number> = {
  walk: 3.5,
  run: 9.0,
  gym: 6.0,
  sport: 7.0,
  other: 4.5,
};

export function estimateActivityCalories(
  activityType: ActivityType,
  durationMin: number,
  weightKg: number | null | undefined,
): number {
  const kg = weightKg && weightKg > 0 ? weightKg : 70;
  const met = ACTIVITY_MET[activityType] ?? 4.5;
  return Math.max(1, Math.round((met * 3.5 * kg * durationMin) / 200));
}

export type DayCaloriesBar = {
  key: string;
  weekday: string;
  isToday: boolean;
  caloriesIn: number;
  caloriesOut: number;
};

export function computeSevenDayBars(
  meals: Meal[],
  activities: Activity[],
  days = 7,
): DayCaloriesBar[] {
  const inMap = new Map<string, number>();
  const outMap = new Map<string, number>();

  for (const m of meals) {
    const k = toLocalDateKey(m.eaten_at);
    if (k) inMap.set(k, (inMap.get(k) ?? 0) + (m.total_calories || 0));
  }
  for (const a of activities) {
    const k = toLocalDateKey(a.performed_at);
    if (k) outMap.set(k, (outMap.get(k) ?? 0) + (a.calories_burned || 0));
  }

  const todayKey = toLocalDateKey(new Date());
  const out: DayCaloriesBar[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = localDaysAgoDate(i);
    const key = toLocalDateKey(d);
    out.push({
      key,
      weekday: PERSIAN_WEEKDAYS_SHORT[getIranianWeekdayIndex(d)],
      isToday: key === todayKey,
      caloriesIn: Math.round(inMap.get(key) ?? 0),
      caloriesOut: Math.round(outMap.get(key) ?? 0),
    });
  }
  return out;
}

export const GOAL_OPTIONS: {
  value: GoalType;
  label: string;
  hint: string;
}[] = [
  {
    value: "lose_weight",
    label: "کاهش وزن",
    hint: "کاهش تدریجی با کنترل کالری و تحرک روزانه",
  },
  {
    value: "maintain",
    label: "حفظ وزن",
    hint: "ثابت نگه داشتن وزن فعلی و نظم در ثبت روزانه",
  },
  {
    value: "build_muscle",
    label: "عضله‌سازی",
    hint: "تغذیه کافی در کنار تمرین منظم",
  },
  {
    value: "gain_weight",
    label: "افزایش وزن",
    hint: "افزایش وزن اصولی با وعده‌های منظم",
  },
];

export const MEAL_OPTIONS: { value: MealType; label: string }[] = [
  { value: "breakfast", label: "صبحانه" },
  { value: "lunch", label: "ناهار" },
  { value: "dinner", label: "شام" },
  { value: "snack", label: "میان‌وعده" },
];

export const ACTIVITY_OPTIONS: {
  value: ActivityType;
  label: string;
  icon:
    | "walk-outline"
    | "flash-outline"
    | "barbell-outline"
    | "basketball-outline"
    | "fitness-outline";
}[] = [
  { value: "walk", label: "پیاده‌روی", icon: "walk-outline" },
  { value: "run", label: "دویدن", icon: "flash-outline" },
  { value: "gym", label: "باشگاه", icon: "barbell-outline" },
  { value: "sport", label: "ورزش", icon: "basketball-outline" },
  { value: "other", label: "سایر", icon: "fitness-outline" },
];

export const MEAL_PRESETS: { name: string; calories: number; portion: number }[] = [
  { name: "تخم‌مرغ و نان سنگک", calories: 420, portion: 1 },
  { name: "سینه مرغ و برنج", calories: 620, portion: 1 },
  { name: "جو دوسر و موز", calories: 380, portion: 1 },
  { name: "ماست یونانی", calories: 180, portion: 1 },
  { name: "شیک پروتئین", calories: 240, portion: 1 },
  { name: "سالاد تن ماهی", calories: 340, portion: 1 },
];

export function goalLabel(type: GoalType): string {
  return GOAL_OPTIONS.find((g) => g.value === type)?.label ?? type;
}

export function mealLabel(type: MealType): string {
  return MEAL_OPTIONS.find((m) => m.value === type)?.label ?? type;
}

export function activityLabel(type: ActivityType): string {
  return ACTIVITY_OPTIONS.find((a) => a.value === type)?.label ?? type;
}

export function activityIcon(type: ActivityType) {
  return (
    ACTIVITY_OPTIONS.find((a) => a.value === type)?.icon ?? "fitness-outline"
  );
}

export function bmiCategoryLabel(cat: BmiCategory | null): string {
  switch (cat) {
    case "underweight":
      return "کمبود وزن";
    case "normal":
      return "نرمال";
    case "overweight":
      return "اضافه‌وزن";
    case "obese":
      return "چاقی";
    default:
      return "ثبت نشده";
  }
}

/** Translates deterministic Django backend hints into fluent everyday Persian. */
export function localizeHint(hint: string): string {
  const trimmed = hint.trim();
  if (trimmed.startsWith("Intake is running ahead of burn")) {
    return "کالری دریافتی‌ات از میزان مصرف جلو زده؛ امروز بهتره یک وعده سبک‌تر انتخاب کنی.";
  }
  if (trimmed.startsWith("You logged food but no activity this week")) {
    return "این هفته غذا ثبت کردی اما هنوز فعالیتی نداری؛ حتی یک پیاده‌روی کوتاه هم حسابه.";
  }
  if (trimmed.startsWith("No activity in the last 3 days")) {
    return "سه روزه فعالیتی ثبت نکردی؛ هر وقت تونستی یک جلسه کوتاه ثبت کن.";
  }
  if (trimmed.startsWith("Back on protocol")) {
    return "دوباره روی روالی؛ ثبت وعده‌ها و فعالیت‌های روزانه رو همین‌طور ادامه بده.";
  }
  const bmiMatch = /^Current BMI category:\s*(\w+)\.?$/i.exec(trimmed);
  if (bmiMatch) {
    const cat = bmiMatch[1].toLowerCase() as BmiCategory;
    return `وضعیت فعلی BMI شما: ${bmiCategoryLabel(cat)}.`;
  }
  return trimmed;
}

export function parseNumberInput(raw: string): number {
  return Number.parseFloat(toEnDigits(raw).trim());
}

export function parseIntInput(raw: string): number {
  return Number.parseInt(toEnDigits(raw).trim(), 10);
}

export function computeBmi(
  heightCm: number | null,
  weightKg: number | null,
): { bmi: number | null; category: BmiCategory | null } {
  if (!heightCm || !weightKg || heightCm <= 0 || weightKg <= 0) {
    return { bmi: null, category: null };
  }
  const h = heightCm / 100;
  const bmi = Math.round((weightKg / (h * h)) * 10) / 10;
  let category: BmiCategory;
  if (bmi < 18.5) category = "underweight";
  else if (bmi < 25) category = "normal";
  else if (bmi < 30) category = "overweight";
  else category = "obese";
  return { bmi, category };
}

export function pad2(n: number): string {
  return n < 10 ? `0${n}` : `${n}`;
}

export function toLocalDateKey(input: string | Date): string {
  const d = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(d.getTime())) return "";
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}

export function localDaysAgoDate(daysAgo: number): Date {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d;
}

export function formatDayHeading(dateKey: string): string {
  const todayKey = toLocalDateKey(new Date());
  const yesterdayKey = toLocalDateKey(localDaysAgoDate(1));
  if (dateKey === todayKey) return "امروز";
  if (dateKey === yesterdayKey) return "دیروز";
  const [y, m, day] = dateKey.split("-").map(Number);
  const d = new Date(y, (m || 1) - 1, day || 1);
  const weekday = PERSIAN_WEEKDAYS_FULL[getIranianWeekdayIndex(d)];
  const j = dateToJalali(d);
  return `${weekday}، ${toFaDigits(j.jd)} ${JALALI_MONTHS[j.jm - 1]}`;
}

export function formatHeaderDate(date = new Date()): string {
  return formatJalaliFull(date);
}

export function formatGoalDeadline(iso: string | null | undefined): string {
  if (!iso) return "";
  return formatJalaliShort(iso);
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return toFaDigits(`${pad2(d.getHours())}:${pad2(d.getMinutes())}`);
}

export function formatKcal(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "۰";
  return toFaDigits(Math.round(value).toLocaleString("en-US"));
}

export function formatSignedKcal(value: number): string {
  const rounded = Math.round(value);
  if (rounded > 0) return `${toFaDigits(rounded.toLocaleString("en-US"))}+`;
  if (rounded < 0) return `${toFaDigits(Math.abs(rounded).toLocaleString("en-US"))}-`;
  return "۰";
}

export function formatDecimalFa(value: number | null | undefined, digits = 1): string {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  return toFaDigits(value.toFixed(digits));
}

export type DayConsistency = {
  key: string;
  weekday: string;
  dayNum: string;
  isToday: boolean;
  logged: boolean;
  mealsCount: number;
  activitiesCount: number;
};

export function computeConsistency(
  meals: Meal[],
  activities: Activity[],
  days = 7,
): DayConsistency[] {
  const mealMap = new Map<string, number>();
  const actMap = new Map<string, number>();

  for (const m of meals) {
    const k = toLocalDateKey(m.eaten_at);
    if (k) mealMap.set(k, (mealMap.get(k) ?? 0) + 1);
  }
  for (const a of activities) {
    const k = toLocalDateKey(a.performed_at);
    if (k) actMap.set(k, (actMap.get(k) ?? 0) + 1);
  }

  const todayKey = toLocalDateKey(new Date());
  const out: DayConsistency[] = [];

  for (let i = days - 1; i >= 0; i--) {
    const d = localDaysAgoDate(i);
    const key = toLocalDateKey(d);
    const j = dateToJalali(d);
    const mealsCount = mealMap.get(key) ?? 0;
    const activitiesCount = actMap.get(key) ?? 0;
    out.push({
      key,
      weekday: PERSIAN_WEEKDAYS_SHORT[getIranianWeekdayIndex(d)],
      dayNum: toFaDigits(j.jd),
      isToday: key === todayKey,
      logged: mealsCount + activitiesCount > 0,
      mealsCount,
      activitiesCount,
    });
  }

  return out;
}

export function computeReturnStreak(meals: Meal[], activities: Activity[]): number {
  const loggedDays = new Set<string>();
  for (const m of meals) {
    const k = toLocalDateKey(m.eaten_at);
    if (k) loggedDays.add(k);
  }
  for (const a of activities) {
    const k = toLocalDateKey(a.performed_at);
    if (k) loggedDays.add(k);
  }
  if (loggedDays.size === 0) return 0;

  const todayKey = toLocalDateKey(new Date());
  const startOffset = loggedDays.has(todayKey) ? 0 : 1;

  let streak = 0;
  for (let offset = startOffset; offset < 365; offset++) {
    const key = toLocalDateKey(localDaysAgoDate(offset));
    if (loggedDays.has(key)) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function isOffProtocolYesterday(
  meals: Meal[],
  activities: Activity[],
  profile: HealthProfile | null,
): boolean {
  const yesterdayKey = toLocalDateKey(localDaysAgoDate(1));
  const todayKey = toLocalDateKey(new Date());

  let hadYesterday = false;
  let hadOlder = false;

  for (const m of meals) {
    const k = toLocalDateKey(m.eaten_at);
    if (k === yesterdayKey) hadYesterday = true;
    else if (k && k < yesterdayKey) hadOlder = true;
  }
  for (const a of activities) {
    const k = toLocalDateKey(a.performed_at);
    if (k === yesterdayKey) hadYesterday = true;
    else if (k && k < yesterdayKey) hadOlder = true;
  }

  if (hadYesterday) return false;
  if (hadOlder) return true;

  if (profile?.updated_at) {
    const updatedKey = toLocalDateKey(profile.updated_at);
    if (updatedKey && updatedKey < todayKey) return true;
  }
  return false;
}

export function computeTodayStats(meals: Meal[], activities: Activity[]) {
  const todayKey = toLocalDateKey(new Date());
  const todayMeals = meals.filter((m) => toLocalDateKey(m.eaten_at) === todayKey);
  const todayActivities = activities.filter(
    (a) => toLocalDateKey(a.performed_at) === todayKey,
  );
  const caloriesIn = todayMeals.reduce((acc, m) => acc + (m.total_calories || 0), 0);
  const caloriesOut = todayActivities.reduce(
    (acc, a) => acc + (a.calories_burned || 0),
    0,
  );
  const activeMinutes = todayActivities.reduce(
    (acc, a) => acc + (a.duration_min || 0),
    0,
  );
  return {
    todayMeals,
    todayActivities,
    caloriesIn,
    caloriesOut,
    balance: caloriesIn - caloriesOut,
    activeMinutes,
  };
}

export function groupByLocalDay<T>(
  items: T[],
  getIso: (item: T) => string,
): { dateKey: string; title: string; items: T[] }[] {
  const map = new Map<string, T[]>();
  for (const item of items) {
    const key = toLocalDateKey(getIso(item)) || "unknown";
    const list = map.get(key) ?? [];
    list.push(item);
    map.set(key, list);
  }
  return Array.from(map.entries())
    .sort(([a], [b]) => (a < b ? 1 : a > b ? -1 : 0))
    .map(([dateKey, groupItems]) => ({
      dateKey,
      title: dateKey === "unknown" ? "سایر" : formatDayHeading(dateKey),
      items: groupItems,
    }));
}
