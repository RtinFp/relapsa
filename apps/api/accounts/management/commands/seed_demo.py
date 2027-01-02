from datetime import datetime, time, timedelta

from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from accounts.models import User
from fitness.models import Activity
from nutrition.models import FoodItem, Meal
from profiles.models import Goal, HealthProfile

DEMO_EMAIL = "demo@relapsa.test"
DEMO_PASSWORD = "relapsa123"

BREAKFASTS = [("تخم‌مرغ و نان سنگک", 420), ("جو دوسر و موز", 380), ("نان و پنیر و گردو", 350)]
LUNCHES = [("سینه مرغ و برنج", 620), ("قورمه‌سبزی و برنج", 780), ("عدس‌پلو", 650)]
DINNERS = [("سالاد تن ماهی", 340), ("خوراک مرغ و سبزیجات", 480), ("کوکو سبزی", 400)]
ACTIVITIES = [("walk", 40, 190), ("gym", 60, 490), ("run", 30, 370), ("sport", 45, 430)]


def at(day, hour, minute=0):
    """Local time on that day, never later than now."""
    moment = datetime.combine(day, time(hour, minute)).astimezone()
    return min(moment, timezone.now())


class Command(BaseCommand):
    help = "Create or reset a demo account with data for the last 7 days."

    @transaction.atomic
    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError("seed_demo only runs with DJANGO_DEBUG=1.")

        User.objects.filter(email=DEMO_EMAIL).delete()
        user = User.objects.create_user(DEMO_EMAIL, DEMO_PASSWORD)
        HealthProfile.objects.filter(user=user).update(
            gender="male", age=23, height_cm=178, weight_kg=78, ideal_weight_kg=73
        )
        today = datetime.now().date()
        Goal.objects.create(
            user=user, type="lose_weight", target_value=73, deadline=today + timedelta(days=90)
        )

        for ago in range(7):
            if ago == 4:
                continue  # one missed day, so the app shows a gap
            day = today - timedelta(days=ago)
            plan = [("breakfast", 8, BREAKFASTS), ("lunch", 13, LUNCHES), ("dinner", 20, DINNERS)]
            for meal_type, hour, foods in plan:
                name, calories = foods[ago % len(foods)]
                meal = Meal.objects.create(user=user, meal_type=meal_type, eaten_at=at(day, hour))
                FoodItem.objects.create(meal=meal, name=name, calories=calories)
                if meal_type == "lunch":
                    FoodItem.objects.create(meal=meal, name="ماست", calories=120)

            if ago != 2:
                kind, minutes, burned = ACTIVITIES[ago % len(ACTIVITIES)]
                Activity.objects.create(
                    user=user,
                    performed_at=at(day, 18),
                    activity_type=kind,
                    duration_min=minutes,
                    calories_burned=burned,
                )

        self.stdout.write(self.style.SUCCESS(f"Demo account ready: {DEMO_EMAIL} / {DEMO_PASSWORD}"))
