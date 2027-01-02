import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";

import { Fonts, Radii, Spacing } from "@/constants/theme";
import {
  addJalaliMonthsFromTodayIso,
  dateToJalali,
  formatJalaliShort,
  getIranianWeekdayIndex,
  isoDateToJalali,
  JALALI_MONTHS,
  jalaliMonthLength,
  jalaliToDate,
  jalaliToIsoDate,
  PERSIAN_WEEKDAYS_SHORT,
  toFaDigits,
} from "@/lib/jalali";
import { useAppTheme } from "@/lib/theme";
import { Button, SheetModal } from "./Primitives";

const QUICK_PRESETS = [
  { label: "۱ ماه دیگر", months: 1 },
  { label: "۳ ماه دیگر", months: 3 },
  { label: "۶ ماه دیگر", months: 6 },
  { label: "۱ سال دیگر", months: 12 },
];

export function JalaliDateField({
  label,
  valueIso,
  onChangeIso,
  placeholder = "انتخاب از تقویم",
  style,
}: {
  label: string;
  valueIso: string | null;
  onChangeIso: (iso: string | null) => void;
  placeholder?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useAppTheme();
  const [open, setOpen] = useState(false);

  const todayJ = useMemo(() => dateToJalali(new Date()), []);
  const selectedJ = useMemo(() => isoDateToJalali(valueIso), [valueIso]);

  const [viewYear, setViewYear] = useState(selectedJ?.jy ?? todayJ.jy);
  const [viewMonth, setViewMonth] = useState(selectedJ?.jm ?? todayJ.jm);

  useEffect(() => {
    if (open) {
      const target = isoDateToJalali(valueIso) ?? dateToJalali(new Date());
      setViewYear(target.jy);
      setViewMonth(target.jm);
    }
  }, [open, valueIso]);

  const cells = useMemo(() => {
    const firstDate = jalaliToDate(viewYear, viewMonth, 1);
    const startOffset = getIranianWeekdayIndex(firstDate); // 0 = شنبه .. 6 = جمعه
    const totalDays = jalaliMonthLength(viewYear, viewMonth);
    const list: (number | null)[] = [];
    for (let i = 0; i < startOffset; i++) list.push(null);
    for (let day = 1; day <= totalDays; day++) list.push(day);
    while (list.length % 7 !== 0) list.push(null);
    return list;
  }, [viewYear, viewMonth]);

  const weeks = useMemo(() => {
    const rows: (number | null)[][] = [];
    for (let i = 0; i < cells.length; i += 7) {
      rows.push(cells.slice(i, i + 7));
    }
    return rows;
  }, [cells]);

  function stepMonth(delta: number) {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m > 12) {
      m = 1;
      y += 1;
    } else if (m < 1) {
      m = 12;
      y -= 1;
    }
    setViewYear(y);
    setViewMonth(m);
  }

  function selectDay(day: number) {
    onChangeIso(jalaliToIsoDate(viewYear, viewMonth, day));
    setOpen(false);
  }

  return (
    <View style={[styles.fieldWrap, style]}>
      <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
        {label}
      </Text>
      <View
        style={[
          styles.triggerBox,
          {
            backgroundColor: palette.surfaceMuted,
            borderColor: valueIso ? palette.borderStrong : palette.border,
          },
        ]}
      >
        <Pressable
          onPress={() => setOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={styles.triggerMain}
        >
          <Ionicons
            name="calendar-outline"
            size={18}
            color={valueIso ? palette.accentText : palette.textMuted}
          />
          <Text
            style={[
              styles.triggerText,
              { color: valueIso ? palette.text : palette.textMuted },
            ]}
            numberOfLines={1}
          >
            {valueIso ? formatJalaliShort(valueIso) : placeholder}
          </Text>
        </Pressable>
        {valueIso ? (
          <Pressable
            onPress={() => onChangeIso(null)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="پاک کردن تاریخ"
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={palette.textMuted}
            />
          </Pressable>
        ) : null}
      </View>

      <SheetModal
        visible={open}
        title="انتخاب تاریخ هدف"
        subtitle="تقویم شمسی — تاریخ انتخابی به‌طور خودکار ذخیره می‌شود."
        onClose={() => setOpen(false)}
      >
        {/* Quick shortcuts */}
        <View style={styles.presetsRow}>
          {QUICK_PRESETS.map((p) => {
            const presetIso = addJalaliMonthsFromTodayIso(p.months);
            const active = valueIso === presetIso;
            return (
              <Pressable
                key={p.label}
                onPress={() => {
                  onChangeIso(presetIso);
                  setOpen(false);
                }}
                accessibilityRole="button"
                accessibilityLabel={p.label}
                style={[
                  styles.presetPill,
                  {
                    backgroundColor: active
                      ? palette.citron
                      : palette.surfaceElevated,
                    borderColor: active ? palette.citron : palette.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.presetText,
                    {
                      color: active
                        ? palette.textOnCitron
                        : palette.textSecondary,
                    },
                  ]}
                >
                  {p.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Month + year navigator */}
        <View
          style={[
            styles.calHeader,
            {
              backgroundColor: palette.surfaceMuted,
              borderColor: palette.border,
            },
          ]}
        >
          <View style={styles.navGroup}>
            <Pressable
              onPress={() => stepMonth(-1)}
              accessibilityRole="button"
              accessibilityLabel="ماه قبل"
              style={[
                styles.navBtn,
                { backgroundColor: palette.surfaceElevated },
              ]}
            >
              <Ionicons
                name="chevron-forward"
                size={18}
                color={palette.text}
              />
            </Pressable>
            <Pressable
              onPress={() => setViewYear((y) => y - 1)}
              accessibilityRole="button"
              accessibilityLabel="سال قبل"
              style={[
                styles.navBtn,
                { backgroundColor: palette.surfaceElevated },
              ]}
            >
              <Text style={[styles.yearStep, { color: palette.textSecondary }]}>
                -۱
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.monthTitle, { color: palette.text }]}>
            {JALALI_MONTHS[viewMonth - 1]} {toFaDigits(viewYear)}
          </Text>

          <View style={styles.navGroup}>
            <Pressable
              onPress={() => setViewYear((y) => y + 1)}
              accessibilityRole="button"
              accessibilityLabel="سال بعد"
              style={[
                styles.navBtn,
                { backgroundColor: palette.surfaceElevated },
              ]}
            >
              <Text style={[styles.yearStep, { color: palette.textSecondary }]}>
                +۱
              </Text>
            </Pressable>
            <Pressable
              onPress={() => stepMonth(1)}
              accessibilityRole="button"
              accessibilityLabel="ماه بعد"
              style={[
                styles.navBtn,
                { backgroundColor: palette.surfaceElevated },
              ]}
            >
              <Ionicons name="chevron-back" size={18} color={palette.text} />
            </Pressable>
          </View>
        </View>

        {/* Weekday headers (شنبه -> جمعه) */}
        <View style={styles.weekRow}>
          {PERSIAN_WEEKDAYS_SHORT.map((w) => (
            <Text
              key={w}
              style={[styles.weekdayCell, { color: palette.textMuted }]}
            >
              {w}
            </Text>
          ))}
        </View>

        {/* Days grid */}
        <View style={styles.grid}>
          {weeks.map((week, wIdx) => (
            <View key={`w-${wIdx}`} style={styles.weekRow}>
              {week.map((day, dIdx) => {
                if (day === null) {
                  return <View key={`e-${wIdx}-${dIdx}`} style={styles.dayCell} />;
                }
                const isSelected =
                  selectedJ?.jy === viewYear &&
                  selectedJ?.jm === viewMonth &&
                  selectedJ?.jd === day;
                const isToday =
                  todayJ.jy === viewYear &&
                  todayJ.jm === viewMonth &&
                  todayJ.jd === day;

                return (
                  <Pressable
                    key={`d-${day}`}
                    onPress={() => selectDay(day)}
                    accessibilityRole="button"
                    accessibilityLabel={`${toFaDigits(day)} ${JALALI_MONTHS[viewMonth - 1]}`}
                    style={[
                      styles.dayCell,
                      {
                        backgroundColor: isSelected
                          ? palette.citron
                          : "transparent",
                        borderColor:
                          isToday && !isSelected
                            ? palette.accentText
                            : "transparent",
                        borderWidth: isToday && !isSelected ? 1.5 : 0,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.dayText,
                        {
                          color: isSelected
                            ? palette.textOnCitron
                            : isToday
                              ? palette.accentText
                              : palette.text,
                          fontFamily:
                            isSelected || isToday ? Fonts.bold : Fonts.medium,
                        },
                      ]}
                    >
                      {toFaDigits(day)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </View>

        {/* Footer actions */}
        <View style={styles.footerRow}>
          {valueIso ? (
            <Button
              label="حذف تاریخ"
              variant="danger"
              compact
              onPress={() => {
                onChangeIso(null);
                setOpen(false);
              }}
              style={styles.flex}
            />
          ) : null}
          <Button
            label="بستن"
            variant="secondary"
            compact
            onPress={() => setOpen(false)}
            style={styles.flex}
          />
        </View>
      </SheetModal>
    </View>
  );
}

const styles = StyleSheet.create({
  fieldWrap: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 12.5,
    textAlign: "right",
  },
  triggerBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: 13,
    minHeight: 48,
    gap: 8,
  },
  triggerMain: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
  },
  triggerText: {
    flex: 1,
    fontFamily: Fonts.medium,
    fontSize: 14,
    textAlign: "right",
  },
  presetsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  presetPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  presetText: {
    fontFamily: Fonts.semibold,
    fontSize: 12.5,
  },
  calHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 8,
  },
  navGroup: {
    flexDirection: "row",
    gap: 6,
  },
  navBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  yearStep: {
    fontFamily: Fonts.bold,
    fontSize: 11.5,
  },
  monthTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15.5,
  },
  weekRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  weekdayCell: {
    flex: 1,
    textAlign: "center",
    fontFamily: Fonts.bold,
    fontSize: 12,
    paddingVertical: 4,
  },
  grid: {
    gap: 6,
  },
  dayCell: {
    flex: 1,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 2,
  },
  dayText: {
    fontSize: 13.5,
  },
  footerRow: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: 4,
  },
  flex: {
    flex: 1,
  },
});
