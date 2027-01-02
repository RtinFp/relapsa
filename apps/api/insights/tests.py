from datetime import timedelta

from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User
from fitness.models import Activity
from nutrition.models import FoodItem, Meal
from profiles.models import HealthProfile

from .models import ProgressReport
from .services import build_hints

PROGRESS = "/api/v1/reports/progress/"
SUGGESTIONS = "/api/v1/suggestions/"


class InsightsTestCase(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("sara@example.com", "strongpass123")
        self.client.force_authenticate(self.user)

    def add_meal(self, calories, days_ago=0, user=None):
        meal = Meal.objects.create(
            user=user or self.user,
            eaten_at=timezone.now() - timedelta(days=days_ago),
            meal_type="lunch",
        )
        FoodItem.objects.create(meal=meal, name="Food", calories=calories)

    def add_activity(self, calories, days_ago=0):
        Activity.objects.create(
            user=self.user,
            performed_at=timezone.now() - timedelta(days=days_ago),
            activity_type="run",
            duration_min=30,
            calories_burned=calories,
        )

    def set_weight(self, weight):
        HealthProfile.objects.filter(user=self.user).update(height_cm=200, weight_kg=weight)


class ProgressTests(InsightsTestCase):
    def test_empty_summary_is_zero(self):
        data = self.client.get(PROGRESS).data
        self.assertEqual(data["period_days"], 7)
        self.assertIsNone(data["bmi"])
        self.assertEqual(data["calories_in"], 0)
        self.assertEqual(data["calories_out"], 0)
        self.assertEqual(data["meals_count"], 0)

    def test_summary_totals_and_balance(self):
        self.set_weight(90)
        self.add_meal(600)
        self.add_meal(400, days_ago=2)
        self.add_activity(300)
        data = self.client.get(PROGRESS).data
        self.assertEqual(data["bmi"], 22.5)
        self.assertEqual(data["calories_in"], 1000)
        self.assertEqual(data["calories_out"], 300)
        self.assertEqual(data["calorie_balance"], 700)
        self.assertEqual(data["meals_count"], 2)
        self.assertEqual(data["activities_count"], 1)

    def test_old_and_foreign_logs_are_ignored(self):
        other = User.objects.create_user("ali@example.com", "strongpass123")
        self.add_meal(500, days_ago=8)
        self.add_activity(200, days_ago=8)
        self.add_meal(500, user=other)
        data = self.client.get(PROGRESS).data
        self.assertEqual(data["meals_count"], 0)
        self.assertEqual(data["activities_count"], 0)

    def test_live_summary_saves_no_snapshot(self):
        self.client.get(PROGRESS)
        self.assertFalse(ProgressReport.objects.exists())


class HintTests(InsightsTestCase):
    def test_overweight_with_surplus_gets_lighter_meal_hint(self):
        self.set_weight(110)
        self.add_meal(1500)
        hints = build_hints(self.user)
        self.assertIn("lighter meal", hints[0])
        self.assertEqual(hints[1], "Current BMI category: overweight.")

    def test_food_without_activity_gets_walk_hint(self):
        self.add_meal(500)
        self.assertIn("short walk", build_hints(self.user)[0])

    def test_no_recent_activity_hint(self):
        self.add_activity(200, days_ago=5)
        self.assertIn("last 3 days", build_hints(self.user)[0])

    def test_recent_activity_gets_encouragement(self):
        self.add_activity(200)
        self.assertEqual(len(build_hints(self.user)), 1)
        self.assertIn("Back on protocol", build_hints(self.user)[0])

    def test_suggestions_endpoint(self):
        res = self.client.get(SUGGESTIONS)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["suggestions"], build_hints(self.user))
