from unittest.mock import patch

from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User

from .models import FoodItem, Meal

MEALS = "/api/v1/meals/"


def meal_body(*items):
    return {
        "eaten_at": timezone.now().isoformat(),
        "meal_type": "lunch",
        "food_items": list(items)
        or [{"name": "Rice", "calories": 300}, {"name": "Chicken", "calories": 250}],
    }


class MealApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("sara@example.com", "strongpass123")
        self.client.force_authenticate(self.user)

    def test_create_meal_sums_calories(self):
        res = self.client.post(MEALS, meal_body(), format="json")
        self.assertEqual(res.status_code, 201)
        self.assertEqual(len(res.data["food_items"]), 2)
        self.assertEqual(res.data["total_calories"], 550)

    def test_portion_does_not_change_total(self):
        body = meal_body({"name": "Rice", "calories": 300, "portion": 2})
        res = self.client.post(MEALS, body, format="json")
        self.assertEqual(res.data["total_calories"], 300)

    def test_update_replaces_food_items(self):
        meal_id = self.client.post(MEALS, meal_body(), format="json").data["id"]
        body = {"food_items": [{"name": "Soup", "calories": 200}]}
        res = self.client.patch(f"{MEALS}{meal_id}/", body, format="json")
        self.assertEqual(res.data["total_calories"], 200)
        self.assertEqual(FoodItem.objects.count(), 1)

    def test_delete_meal_removes_items(self):
        meal_id = self.client.post(MEALS, meal_body(), format="json").data["id"]
        self.assertEqual(self.client.delete(f"{MEALS}{meal_id}/").status_code, 204)
        self.assertFalse(FoodItem.objects.exists())

    def test_invalid_items_are_rejected(self):
        for item in (
            {"name": "Rice", "calories": -1},
            {"name": "Rice", "calories": 100, "portion": 0},
        ):
            with self.subTest(item=item):
                res = self.client.post(MEALS, meal_body(item), format="json")
                self.assertEqual(res.status_code, 400)
        self.assertFalse(Meal.objects.exists())

    def test_failed_create_is_rolled_back(self):
        with patch.object(FoodItem.objects, "create", side_effect=RuntimeError):
            with self.assertRaises(RuntimeError):
                self.client.post(MEALS, meal_body(), format="json")
        self.assertFalse(Meal.objects.exists())

    def test_failed_update_keeps_old_items(self):
        meal_id = self.client.post(MEALS, meal_body(), format="json").data["id"]
        body = {"food_items": [{"name": "Soup", "calories": 200}]}
        with patch.object(FoodItem.objects, "create", side_effect=RuntimeError):
            with self.assertRaises(RuntimeError):
                self.client.patch(f"{MEALS}{meal_id}/", body, format="json")
        self.assertEqual(FoodItem.objects.count(), 2)

    def test_other_users_meal_is_hidden(self):
        other = User.objects.create_user("ali@example.com", "strongpass123")
        meal = Meal.objects.create(user=other, eaten_at=timezone.now(), meal_type="dinner")
        url = f"{MEALS}{meal.id}/"
        self.assertEqual(len(self.client.get(MEALS).data), 0)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.patch(url, {"note": "x"}).status_code, 404)
