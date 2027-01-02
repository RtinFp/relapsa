from django.test import SimpleTestCase
from rest_framework.test import APITestCase

from accounts.models import User

from .models import Goal, HealthProfile

PROFILE = "/api/v1/profile/"
GOALS = "/api/v1/goals/"


class BmiTests(SimpleTestCase):
    def test_bmi_formula(self):
        profile = HealthProfile(height_cm=175, weight_kg=70)
        self.assertEqual(profile.bmi(), 22.9)

    def test_missing_metrics_give_no_bmi(self):
        profile = HealthProfile(height_cm=175)
        self.assertIsNone(profile.bmi())
        self.assertIsNone(profile.bmi_category())

    def test_category_boundaries(self):
        # At 200 cm, BMI is exactly weight / 4.
        cases = [(73.6, "underweight"), (74, "normal"), (100, "overweight"), (120, "obese")]
        for weight, expected in cases:
            with self.subTest(weight=weight):
                profile = HealthProfile(height_cm=200, weight_kg=weight)
                self.assertEqual(profile.bmi_category(), expected)


class ProfileApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("sara@example.com", "strongpass123")
        self.client.force_authenticate(self.user)

    def test_new_profile_is_empty(self):
        res = self.client.get(PROFILE)
        self.assertEqual(res.status_code, 200)
        self.assertIsNone(res.data["bmi"])
        self.assertFalse(res.data["is_complete"])

    def test_update_profile_returns_bmi(self):
        body = {"gender": "female", "age": 22, "height_cm": 175, "weight_kg": 70}
        res = self.client.patch(PROFILE, body, format="json")
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["bmi"], 22.9)
        self.assertEqual(res.data["bmi_category"], "normal")
        self.assertTrue(res.data["is_complete"])

    def test_out_of_range_values_are_rejected(self):
        for field, value in (("age", 0), ("height_cm", -170), ("weight_kg", 900)):
            with self.subTest(field=field):
                res = self.client.patch(PROFILE, {field: value}, format="json")
                self.assertEqual(res.status_code, 400)

    def test_missing_profile_is_recreated(self):
        HealthProfile.objects.filter(user=self.user).delete()
        self.assertEqual(self.client.get(PROFILE).status_code, 200)
        self.assertTrue(HealthProfile.objects.filter(user=self.user).exists())


class GoalApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("sara@example.com", "strongpass123")
        self.client.force_authenticate(self.user)

    def test_goal_crud(self):
        res = self.client.post(GOALS, {"type": "lose_weight", "target_value": 65}, format="json")
        self.assertEqual(res.status_code, 201)
        url = f"{GOALS}{res.data['id']}/"

        self.assertEqual(len(self.client.get(GOALS).data), 1)
        res = self.client.patch(url, {"target_value": 63}, format="json")
        self.assertEqual(res.data["target_value"], 63)
        self.assertEqual(self.client.delete(url).status_code, 204)
        self.assertFalse(Goal.objects.exists())

    def test_invalid_goal_is_rejected(self):
        self.assertEqual(self.client.post(GOALS, {"type": "fly"}).status_code, 400)
        res = self.client.post(GOALS, {"type": "maintain", "target_value": -5})
        self.assertEqual(res.status_code, 400)

    def test_other_users_goal_is_hidden(self):
        other = User.objects.create_user("ali@example.com", "strongpass123")
        goal = Goal.objects.create(user=other, type="maintain")
        url = f"{GOALS}{goal.id}/"
        self.assertEqual(len(self.client.get(GOALS).data), 0)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
