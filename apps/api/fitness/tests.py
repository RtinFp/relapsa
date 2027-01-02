from django.utils import timezone
from rest_framework.test import APITestCase

from accounts.models import User

from .models import Activity

ACTIVITIES = "/api/v1/activities/"


def activity_body(**changes):
    body = {
        "performed_at": timezone.now().isoformat(),
        "activity_type": "run",
        "duration_min": 30,
        "calories_burned": 300,
    }
    return {**body, **changes}


class ActivityApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user("sara@example.com", "strongpass123")
        self.other = User.objects.create_user("ali@example.com", "strongpass123")
        self.client.force_authenticate(self.user)

    def test_activity_crud(self):
        res = self.client.post(ACTIVITIES, activity_body(), format="json")
        self.assertEqual(res.status_code, 201)
        url = f"{ACTIVITIES}{res.data['id']}/"

        self.assertEqual(len(self.client.get(ACTIVITIES).data), 1)
        res = self.client.patch(url, {"duration_min": 45}, format="json")
        self.assertEqual(res.data["duration_min"], 45)
        self.assertEqual(self.client.delete(url).status_code, 204)

    def test_owner_comes_from_token(self):
        self.client.post(ACTIVITIES, activity_body(user=str(self.other.id)), format="json")
        self.assertEqual(Activity.objects.get().user, self.user)

    def test_invalid_values_are_rejected(self):
        for change in ({"duration_min": 0}, {"calories_burned": -10}, {"activity_type": "fly"}):
            with self.subTest(change=change):
                res = self.client.post(ACTIVITIES, activity_body(**change), format="json")
                self.assertEqual(res.status_code, 400)

    def test_other_users_activity_is_hidden(self):
        activity = Activity.objects.create(
            user=self.other,
            performed_at=timezone.now(),
            activity_type="walk",
            duration_min=20,
            calories_burned=90,
        )
        url = f"{ACTIVITIES}{activity.id}/"
        self.assertEqual(len(self.client.get(ACTIVITIES).data), 0)
        self.assertEqual(self.client.get(url).status_code, 404)
        self.assertEqual(self.client.delete(url).status_code, 404)
