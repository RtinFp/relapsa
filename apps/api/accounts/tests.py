from io import StringIO

from django.contrib import admin
from django.core.management import call_command
from django.test import override_settings
from rest_framework.test import APITestCase

from fitness.models import Activity
from insights.models import ProgressReport
from nutrition.models import FoodItem, Meal
from profiles.models import Goal, HealthProfile

from .models import User

REGISTER = "/api/v1/auth/register/"
LOGIN = "/api/v1/auth/login/"
REFRESH = "/api/v1/auth/refresh/"
ME = "/api/v1/auth/me/"
CREDS = {"email": "sara@example.com", "password": "strongpass123"}


class RegisterTests(APITestCase):
    def test_register_returns_user_and_tokens(self):
        res = self.client.post(REGISTER, CREDS)
        self.assertEqual(res.status_code, 201)
        self.assertEqual(res.data["email"], CREDS["email"])
        self.assertIn("access", res.data)
        self.assertIn("refresh", res.data)
        self.assertNotIn("password", res.data)

    def test_register_hashes_password_and_creates_profile(self):
        self.client.post(REGISTER, CREDS)
        user = User.objects.get(email=CREDS["email"])
        self.assertNotEqual(user.password, CREDS["password"])
        self.assertTrue(user.check_password(CREDS["password"]))
        self.assertTrue(HealthProfile.objects.filter(user=user).exists())

    def test_duplicate_email_is_rejected(self):
        User.objects.create_user(**CREDS)
        self.assertEqual(self.client.post(REGISTER, CREDS).status_code, 400)

    def test_short_password_is_rejected(self):
        res = self.client.post(REGISTER, {**CREDS, "password": "short"})
        self.assertEqual(res.status_code, 400)
        self.assertIn("password", res.data)


class LoginTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(**CREDS)

    def test_login_and_read_current_user(self):
        tokens = self.client.post(LOGIN, CREDS).data
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {tokens['access']}")
        res = self.client.get(ME)
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data["email"], CREDS["email"])

    def test_wrong_password_is_rejected(self):
        res = self.client.post(LOGIN, {**CREDS, "password": "wrongpass123"})
        self.assertEqual(res.status_code, 401)

    def test_inactive_user_cannot_login(self):
        self.user.is_active = False
        self.user.save()
        self.assertEqual(self.client.post(LOGIN, CREDS).status_code, 401)

    def test_private_routes_need_token(self):
        for path in ("auth/me/", "profile/", "goals/", "meals/", "activities/", "reports/progress/"):
            with self.subTest(path=path):
                self.assertEqual(self.client.get(f"/api/v1/{path}").status_code, 401)

    def test_refresh_gives_new_access_token(self):
        tokens = self.client.post(LOGIN, CREDS).data
        res = self.client.post(REFRESH, {"refresh": tokens["refresh"]})
        self.assertEqual(res.status_code, 200)
        self.assertIn("access", res.data)


class AdminAndSeedTests(APITestCase):
    def test_all_models_are_in_admin(self):
        for model in (User, HealthProfile, Goal, Meal, FoodItem, Activity, ProgressReport):
            self.assertTrue(admin.site.is_registered(model))

    def test_only_staff_can_open_admin(self):
        self.client.force_login(User.objects.create_user(**CREDS))
        self.assertEqual(self.client.get("/admin/").status_code, 302)

        self.client.force_login(User.objects.create_superuser("admin@example.com", "strongpass123"))
        self.assertEqual(self.client.get("/admin/").status_code, 200)

    @override_settings(DEBUG=True)
    def test_seed_demo_can_run_twice(self):
        call_command("seed_demo", stdout=StringIO())
        call_command("seed_demo", stdout=StringIO())
        user = User.objects.get(email="demo@relapsa.test")
        self.assertTrue(user.health_profile.is_complete)
        self.assertEqual(user.meals.count(), 18)
