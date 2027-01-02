import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { Fonts } from "@/constants/theme";
import { useRelapsaData } from "@/lib/data";
import { computeBmi, parseNumberInput } from "@/lib/protocol";
import { useAppTheme } from "@/lib/theme";
import { BmiScaleBar } from "./BmiScaleBar";
import { Button, NoticeBanner, SheetModal, TextField } from "./Primitives";

export function WeightCheckInModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { palette } = useAppTheme();
  const { profile, saveProfile } = useRelapsaData();
  const [weight, setWeight] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (visible) {
      setWeight(profile?.weight_kg ? String(profile.weight_kg) : "");
      setError(null);
    }
  }, [visible, profile?.weight_kg]);

  const parsed = parseNumberInput(weight);
  const validWeight = Number.isFinite(parsed) && parsed > 20 && parsed < 400;
  const preview = computeBmi(
    profile?.height_cm ?? null,
    validWeight ? parsed : null,
  );

  async function onSave() {
    if (!validWeight) {
      setError("لطفاً وزن معتبر بر حسب کیلوگرم وارد کنید (مثلاً ۷۲.۵).");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await saveProfile({ weight_kg: parsed });
      onClose();
    } catch (e) {
      setError(e instanceof Error ? e.message : "ذخیره وزن ناموفق بود.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <SheetModal
      visible={visible}
      title="ثبت وزن جدید"
      subtitle="پروفایل سلامت به‌روزرسانی می‌شود و BMI دوباره محاسبه می‌گردد."
      onClose={onClose}
    >
      <TextField
        label="وزن فعلی"
        value={weight}
        onChangeText={setWeight}
        placeholder="72.5"
        unit="کیلوگرم"
        keyboardType="decimal-pad"
        ltr
      />

      {profile?.height_cm && validWeight ? (
        <View
          style={[
            styles.previewBox,
            {
              backgroundColor: palette.surfaceMuted,
              borderColor: palette.border,
            },
          ]}
        >
          <Text style={[styles.previewLabel, { color: palette.textMuted }]}>
            پیش‌نمایش BMI جدید
          </Text>
          <BmiScaleBar bmi={preview.bmi} category={preview.category} />
        </View>
      ) : null}

      {error ? <NoticeBanner tone="error" message={error} /> : null}

      <View style={styles.actions}>
        <Button
          label="انصراف"
          variant="secondary"
          onPress={onClose}
          disabled={busy}
          style={styles.flex}
        />
        <Button
          label="ذخیره وزن"
          onPress={onSave}
          busy={busy}
          style={styles.flex}
        />
      </View>
    </SheetModal>
  );
}

const styles = StyleSheet.create({
  previewBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  previewLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 11.5,
    textAlign: "right",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
  },
  flex: {
    flex: 1,
  },
});
