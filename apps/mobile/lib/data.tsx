import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "./auth";
import {
  relapsaApi,
  type Activity,
  type ActivityPayload,
  type Goal,
  type GoalPayload,
  type HealthProfile,
  type HealthProfilePatch,
  type Meal,
  type MealPayload,
  type ProgressSummary,
} from "./relapsaApi";

type RelapsaDataValue = {
  hydrated: boolean;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  profile: HealthProfile | null;
  goals: Goal[];
  meals: Meal[];
  activities: Activity[];
  progress: ProgressSummary | null;
  refreshAll: (silent?: boolean) => Promise<void>;
  saveProfile: (patch: HealthProfilePatch) => Promise<HealthProfile>;
  createGoal: (payload: GoalPayload) => Promise<Goal>;
  updateGoal: (id: string, payload: Partial<GoalPayload>) => Promise<Goal>;
  deleteGoal: (id: string) => Promise<void>;
  createMeal: (payload: MealPayload) => Promise<Meal>;
  updateMeal: (id: string, payload: Partial<MealPayload>) => Promise<Meal>;
  deleteMeal: (id: string) => Promise<void>;
  createActivity: (payload: ActivityPayload) => Promise<Activity>;
  updateActivity: (
    id: string,
    payload: Partial<ActivityPayload>,
  ) => Promise<Activity>;
  deleteActivity: (id: string) => Promise<void>;
};

const RelapsaDataContext = createContext<RelapsaDataValue | null>(null);

export function RelapsaDataProvider({ children }: { children: ReactNode }) {
  const { ready: authReady, user, accessToken } = useAuth();

  const [hydrated, setHydrated] = useState(false);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [profile, setProfile] = useState<HealthProfile | null>(null);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [progress, setProgress] = useState<ProgressSummary | null>(null);

  const requireToken = useCallback(() => {
    if (!accessToken) throw new Error("برای ادامه دوباره وارد حساب شوید.");
    return accessToken;
  }, [accessToken]);

  const refreshProgress = useCallback(async (token: string) => {
    const nextProgress = await relapsaApi.getProgress(token);
    setProgress(nextProgress);
  }, []);

  const refreshAll = useCallback(
    async (silent = false) => {
      if (!accessToken) return;
      if (silent) setRefreshing(true);
      else setLoading(true);
      setError(null);
      try {
        const [p, g, m, a, r] = await Promise.all([
          relapsaApi.getProfile(accessToken),
          relapsaApi.listGoals(accessToken),
          relapsaApi.listMeals(accessToken),
          relapsaApi.listActivities(accessToken),
          relapsaApi.getProgress(accessToken),
        ]);
        setProfile(p);
        setGoals(g);
        setMeals(m);
        setActivities(a);
        setProgress(r);
      } catch (e) {
        setError(
          e instanceof Error ? e.message : "بارگذاری اطلاعات ناموفق بود.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
        setHydrated(true);
      }
    },
    [accessToken],
  );

  useEffect(() => {
    if (!authReady) return;
    if (!user || !accessToken) {
      setProfile(null);
      setGoals([]);
      setMeals([]);
      setActivities([]);
      setProgress(null);
      setError(null);
      setHydrated(true);
      return;
    }
    setHydrated(false);
    void refreshAll(false);
  }, [authReady, user?.id, accessToken, refreshAll]);

  const saveProfile = useCallback(
    async (patch: HealthProfilePatch) => {
      const token = requireToken();
      const updated = await relapsaApi.patchProfile(token, patch);
      setProfile(updated);
      await refreshProgress(token).catch(() => undefined);
      return updated;
    },
    [requireToken, refreshProgress],
  );

  const createGoal = useCallback(
    async (payload: GoalPayload) => {
      const token = requireToken();
      const created = await relapsaApi.createGoal(token, payload);
      setGoals((prev) => [created, ...prev]);
      return created;
    },
    [requireToken],
  );

  const updateGoal = useCallback(
    async (id: string, payload: Partial<GoalPayload>) => {
      const token = requireToken();
      const updated = await relapsaApi.patchGoal(token, id, payload);
      setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
      return updated;
    },
    [requireToken],
  );

  const deleteGoal = useCallback(
    async (id: string) => {
      const token = requireToken();
      await relapsaApi.deleteGoal(token, id);
      setGoals((prev) => prev.filter((g) => g.id !== id));
    },
    [requireToken],
  );

  const createMeal = useCallback(
    async (payload: MealPayload) => {
      const token = requireToken();
      const created = await relapsaApi.createMeal(token, payload);
      setMeals((prev) =>
        [created, ...prev].sort((a, b) =>
          a.eaten_at < b.eaten_at ? 1 : -1,
        ),
      );
      await refreshProgress(token).catch(() => undefined);
      return created;
    },
    [requireToken, refreshProgress],
  );

  const updateMeal = useCallback(
    async (id: string, payload: Partial<MealPayload>) => {
      const token = requireToken();
      const updated = await relapsaApi.patchMeal(token, id, payload);
      setMeals((prev) =>
        prev
          .map((m) => (m.id === id ? updated : m))
          .sort((a, b) => (a.eaten_at < b.eaten_at ? 1 : -1)),
      );
      await refreshProgress(token).catch(() => undefined);
      return updated;
    },
    [requireToken, refreshProgress],
  );

  const deleteMeal = useCallback(
    async (id: string) => {
      const token = requireToken();
      await relapsaApi.deleteMeal(token, id);
      setMeals((prev) => prev.filter((m) => m.id !== id));
      await refreshProgress(token).catch(() => undefined);
    },
    [requireToken, refreshProgress],
  );

  const createActivity = useCallback(
    async (payload: ActivityPayload) => {
      const token = requireToken();
      const created = await relapsaApi.createActivity(token, payload);
      setActivities((prev) =>
        [created, ...prev].sort((a, b) =>
          a.performed_at < b.performed_at ? 1 : -1,
        ),
      );
      await refreshProgress(token).catch(() => undefined);
      return created;
    },
    [requireToken, refreshProgress],
  );

  const updateActivity = useCallback(
    async (id: string, payload: Partial<ActivityPayload>) => {
      const token = requireToken();
      const updated = await relapsaApi.patchActivity(token, id, payload);
      setActivities((prev) =>
        prev
          .map((a) => (a.id === id ? updated : a))
          .sort((a, b) => (a.performed_at < b.performed_at ? 1 : -1)),
      );
      await refreshProgress(token).catch(() => undefined);
      return updated;
    },
    [requireToken, refreshProgress],
  );

  const deleteActivity = useCallback(
    async (id: string) => {
      const token = requireToken();
      await relapsaApi.deleteActivity(token, id);
      setActivities((prev) => prev.filter((a) => a.id !== id));
      await refreshProgress(token).catch(() => undefined);
    },
    [requireToken, refreshProgress],
  );

  const value = useMemo<RelapsaDataValue>(
    () => ({
      hydrated,
      loading,
      refreshing,
      error,
      profile,
      goals,
      meals,
      activities,
      progress,
      refreshAll,
      saveProfile,
      createGoal,
      updateGoal,
      deleteGoal,
      createMeal,
      updateMeal,
      deleteMeal,
      createActivity,
      updateActivity,
      deleteActivity,
    }),
    [
      hydrated,
      loading,
      refreshing,
      error,
      profile,
      goals,
      meals,
      activities,
      progress,
      refreshAll,
      saveProfile,
      createGoal,
      updateGoal,
      deleteGoal,
      createMeal,
      updateMeal,
      deleteMeal,
      createActivity,
      updateActivity,
      deleteActivity,
    ],
  );

  return (
    <RelapsaDataContext.Provider value={value}>
      {children}
    </RelapsaDataContext.Provider>
  );
}

export function useRelapsaData() {
  const ctx = useContext(RelapsaDataContext);
  if (!ctx) {
    throw new Error("useRelapsaData must be used inside RelapsaDataProvider");
  }
  return ctx;
}
