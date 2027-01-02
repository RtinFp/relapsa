from rest_framework import serializers

from .models import Goal, HealthProfile


def positive(value):
    if value is not None and value <= 0:
        raise serializers.ValidationError("Value must be greater than 0.")


class HealthProfileSerializer(serializers.ModelSerializer):
    bmi = serializers.SerializerMethodField()
    bmi_category = serializers.SerializerMethodField()
    is_complete = serializers.BooleanField(read_only=True)

    class Meta:
        model = HealthProfile
        fields = (
            "id",
            "gender",
            "age",
            "height_cm",
            "weight_kg",
            "ideal_weight_kg",
            "bmi",
            "bmi_category",
            "is_complete",
            "updated_at",
        )
        read_only_fields = ("id", "bmi", "bmi_category", "is_complete", "updated_at")
        extra_kwargs = {
            "age": {"min_value": 10, "max_value": 120},
            "height_cm": {"min_value": 80, "max_value": 250},
            "weight_kg": {"min_value": 25, "max_value": 350},
            "ideal_weight_kg": {"min_value": 25, "max_value": 350},
        }

    def get_bmi(self, obj):
        return obj.bmi()

    def get_bmi_category(self, obj):
        return obj.bmi_category()


class GoalSerializer(serializers.ModelSerializer):
    class Meta:
        model = Goal
        fields = ("id", "type", "target_value", "deadline", "created_at")
        read_only_fields = ("id", "created_at")
        extra_kwargs = {"target_value": {"validators": [positive]}}
