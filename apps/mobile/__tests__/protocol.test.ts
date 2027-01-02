import { describe, expect, test } from "@jest/globals";

import {
  computeBmi,
  computeConsistency,
  computeReturnStreak,
  computeSevenDayBars,
  computeTodayStats,
  estimateActivityCalories,
  groupByLocalDay,
  isOffProtocolYesterday,
  localDaysAgoDate,
  localizeHint,
  parseIntInput,
  parseNumberInput,
} from "../lib/protocol";
import type { Activity, Meal } from "../lib/relapsaApi";

function meal(daysAgo: number, calories = 500): Meal {
  const at = localDaysAgoDate(daysAgo).toISOString();
  return {
    id: `m${daysAgo}`,
    eaten_at: at,
    meal_type: "lunch",
    note: "",
    food_items: [],
    total_calories: calories,
    created_at: at,
  };
}

function activity(daysAgo: number, calories = 200): Activity {
  const at = localDaysAgoDate(daysAgo).toISOString();
  return {
    id: `a${daysAgo}`,
    performed_at: at,
    activity_type: "walk",
    duration_min: 40,
    calories_burned: calories,
    note: "",
    created_at: at,
  };
}

describe("BMI", () => {
  test("matches the backend formula", () => {
    expect(computeBmi(175, 70)).toEqual({ bmi: 22.9, category: "normal" });
  });

  test.each([
    [73.6, "underweight"],
    [74, "normal"],
    [100, "overweight"],
    [120, "obese"],
  ])("weight %p at 200 cm is %s", (weight, category) => {
    expect(computeBmi(200, weight).category).toBe(category);
  });

  test("returns null without valid metrics", () => {
    expect(computeBmi(null, 70).bmi).toBeNull();
    expect(computeBmi(175, -1).bmi).toBeNull();
  });
});

describe("number input", () => {
  test("accepts Persian digits", () => {
    expect(parseNumberInput("۷۲٫۵")).toBe(72.5);
    expect(parseIntInput("۲۳")).toBe(23);
  });

  test("returns NaN for empty input", () => {
    expect(parseNumberInput("")).toBeNaN();
  });
});

describe("streaks", () => {
  test("counts consecutive days", () => {
    expect(computeReturnStreak([meal(0), meal(1), meal(3)], [activity(2)])).toBe(4);
    expect(computeReturnStreak([meal(0), meal(2)], [])).toBe(1);
  });

  test("keeps yesterday's streak until today ends", () => {
    expect(computeReturnStreak([meal(1), meal(2)], [])).toBe(2);
  });

  test("is zero with no logs", () => {
    expect(computeReturnStreak([], [])).toBe(0);
  });

  test("detects a missed yesterday", () => {
    expect(isOffProtocolYesterday([meal(3)], [], null)).toBe(true);
    expect(isOffProtocolYesterday([meal(1), meal(3)], [], null)).toBe(false);
    expect(isOffProtocolYesterday([], [], null)).toBe(false);
  });
});

describe("daily stats", () => {
  test("today's totals ignore older logs", () => {
    const stats = computeTodayStats([meal(0, 600), meal(1, 900)], [activity(0, 250)]);
    expect(stats.caloriesIn).toBe(600);
    expect(stats.balance).toBe(350);
    expect(stats.activeMinutes).toBe(40);
  });

  test("seven-day bars end with today", () => {
    const bars = computeSevenDayBars([meal(0, 600)], [activity(6, 100)]);
    expect(bars).toHaveLength(7);
    expect(bars[0].caloriesOut).toBe(100);
    expect(bars[6]).toMatchObject({ isToday: true, caloriesIn: 600 });
  });

  test("consistency marks logged days", () => {
    const days = computeConsistency([meal(0)], []);
    expect(days.filter((d) => d.logged)).toHaveLength(1);
  });

  test("groups newest day first", () => {
    const groups = groupByLocalDay([meal(1), meal(0)], (m) => m.eaten_at);
    expect(groups.map((g) => g.title)).toEqual(["امروز", "دیروز"]);
  });
});

test("activity estimate uses the MET formula", () => {
  // 9 MET * 3.5 * 80 kg * 30 min / 200
  expect(estimateActivityCalories("run", 30, 80)).toBe(378);
});

test("backend hints are translated", () => {
  expect(localizeHint("Current BMI category: normal.")).toContain("نرمال");
  expect(localizeHint("unknown hint")).toBe("unknown hint");
});
