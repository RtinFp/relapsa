import { api } from "./api";

export type BmiCategory = "underweight" | "normal" | "overweight" | "obese";

export type HealthProfile = {
  id: string;
  gender: string;
  age: number | null;
  height_cm: number | null;
  weight_kg: number | null;
  ideal_weight_kg: number | null;
  bmi: number | null;
  bmi_category: BmiCategory | null;
  is_complete: boolean;
  updated_at: string;
};

export type HealthProfilePatch = {
  gender?: string;
  age?: number | null;
  height_cm?: number | null;
  weight_kg?: number | null;
  ideal_weight_kg?: number | null;
};

export type GoalType =
  | "lose_weight"
  | "gain_weight"
  | "maintain"
  | "build_muscle";

export type Goal = {
  id: string;
  type: GoalType;
  target_value: number | null;
  deadline: string | null;
  created_at: string;
};

export type GoalPayload = {
  type: GoalType;
  target_value?: number | null;
  deadline?: string | null;
};

export type MealType = "breakfast" | "lunch" | "dinner" | "snack";

export type FoodItem = {
  id: string;
  name: string;
  calories: number;
  portion: number;
};

export type FoodItemInput = {
  name: string;
  calories: number;
  portion?: number;
};

export type Meal = {
  id: string;
  eaten_at: string;
  meal_type: MealType;
  note: string;
  food_items: FoodItem[];
  total_calories: number;
  created_at: string;
};

export type MealPayload = {
  eaten_at: string;
  meal_type: MealType;
  note?: string;
  food_items: FoodItemInput[];
};

export type ActivityType = "walk" | "run" | "gym" | "sport" | "other";

export type Activity = {
  id: string;
  performed_at: string;
  activity_type: ActivityType;
  duration_min: number;
  calories_burned: number;
  note: string;
  created_at: string;
};

export type ActivityPayload = {
  performed_at: string;
  activity_type: ActivityType;
  duration_min: number;
  calories_burned: number;
  note?: string;
};

export type ProgressSummary = {
  bmi: number | null;
  bmi_category: BmiCategory | null;
  period_days: number;
  calories_in: number;
  calories_out: number;
  calorie_balance: number;
  meals_count: number;
  activities_count: number;
  suggestions: string[];
};

export const relapsaApi = {
  getProfile: (token: string) =>
    api<HealthProfile>("/profile/", { token }),

  patchProfile: (token: string, body: HealthProfilePatch) =>
    api<HealthProfile>("/profile/", { method: "PATCH", body, token }),

  listGoals: (token: string) => api<Goal[]>("/goals/", { token }),

  createGoal: (token: string, body: GoalPayload) =>
    api<Goal>("/goals/", { method: "POST", body, token }),

  patchGoal: (token: string, id: string, body: Partial<GoalPayload>) =>
    api<Goal>(`/goals/${id}/`, { method: "PATCH", body, token }),

  deleteGoal: (token: string, id: string) =>
    api<null>(`/goals/${id}/`, { method: "DELETE", token }),

  listMeals: (token: string) => api<Meal[]>("/meals/", { token }),

  createMeal: (token: string, body: MealPayload) =>
    api<Meal>("/meals/", { method: "POST", body, token }),

  patchMeal: (token: string, id: string, body: Partial<MealPayload>) =>
    api<Meal>(`/meals/${id}/`, { method: "PATCH", body, token }),

  deleteMeal: (token: string, id: string) =>
    api<null>(`/meals/${id}/`, { method: "DELETE", token }),

  listActivities: (token: string) => api<Activity[]>("/activities/", { token }),

  createActivity: (token: string, body: ActivityPayload) =>
    api<Activity>("/activities/", { method: "POST", body, token }),

  patchActivity: (token: string, id: string, body: Partial<ActivityPayload>) =>
    api<Activity>(`/activities/${id}/`, { method: "PATCH", body, token }),

  deleteActivity: (token: string, id: string) =>
    api<null>(`/activities/${id}/`, { method: "DELETE", token }),

  getProgress: (token: string) =>
    api<ProgressSummary>("/reports/progress/", { token }),

  getSuggestions: (token: string) =>
    api<{ suggestions: string[] }>("/suggestions/", { token }),
};
