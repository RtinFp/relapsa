import { Ionicons } from "@expo/vector-icons";
import { useState, type ReactNode } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from "react-native";

import { Fonts, Layout, Radii, Spacing } from "@/constants/theme";
import { toFaDigits } from "@/lib/jalali";
import type { DayConsistency } from "@/lib/protocol";
import { useAppTheme } from "@/lib/theme";

export function Card({
  children,
  style,
  tone = "default",
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  tone?: "default" | "elevated" | "citron" | "warning";
}) {
  const { palette } = useAppTheme();

  const toneStyle: ViewStyle =
    tone === "elevated"
      ? {
          backgroundColor: palette.surfaceElevated,
          borderColor: palette.borderStrong,
        }
      : tone === "citron"
        ? {
            backgroundColor: palette.accentBg,
            borderColor: palette.accentBorder,
          }
        : tone === "warning"
          ? {
              backgroundColor: palette.warningSoft,
              borderColor: palette.warningBorder,
            }
          : {
              backgroundColor: palette.surface,
              borderColor: palette.border,
            };

  return <View style={[styles.card, toneStyle, style]}>{children}</View>;
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

export function Button({
  label,
  onPress,
  variant = "primary",
  busy = false,
  disabled = false,
  icon,
  compact = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  busy?: boolean;
  disabled?: boolean;
  icon?: keyof typeof Ionicons.glyphMap;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { palette } = useAppTheme();
  const isDisabled = disabled || busy;

  const textColor =
    variant === "primary"
      ? palette.textOnCitron
      : variant === "danger"
        ? palette.danger
        : palette.text;

  const variantStyle: ViewStyle =
    variant === "primary"
      ? { backgroundColor: palette.citron }
      : variant === "secondary"
        ? {
            backgroundColor: palette.surfaceElevated,
            borderWidth: 1,
            borderColor: palette.borderStrong,
          }
        : variant === "danger"
          ? {
              backgroundColor: palette.dangerSoft,
              borderWidth: 1,
              borderColor: palette.dangerBorder,
            }
          : { backgroundColor: "transparent" };

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.btn,
        compact && styles.btnCompact,
        variantStyle,
        pressed && !isDisabled && styles.btnPressed,
        isDisabled && styles.btnDisabled,
        style,
      ]}
    >
      {busy ? (
        <ActivityIndicator color={textColor} size="small" />
      ) : (
        <View style={styles.btnInner}>
          {icon ? (
            <Ionicons name={icon} size={compact ? 16 : 18} color={textColor} />
          ) : null}
          <Text
            style={[
              styles.btnText,
              compact && styles.btnTextCompact,
              { color: textColor },
            ]}
          >
            {label}
          </Text>
        </View>
      )}
    </Pressable>
  );
}

export function TextField({
  label,
  value,
  onChangeText,
  placeholder,
  unit,
  error,
  hint,
  keyboardType,
  secureTextEntry,
  autoCapitalize = "sentences",
  multiline = false,
  ltr = false,
  rightAccessory,
  style,
  ...rest
}: {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  unit?: string;
  error?: string | null;
  hint?: string;
  keyboardType?: KeyboardTypeOptions;
  secureTextEntry?: boolean;
  autoCapitalize?: TextInputProps["autoCapitalize"];
  multiline?: boolean;
  ltr?: boolean;
  rightAccessory?: ReactNode;
  style?: StyleProp<ViewStyle>;
} & Omit<TextInputProps, "style" | "value" | "onChangeText">) {
  const { palette } = useAppTheme();
  const [focused, setFocused] = useState(false);

  return (
    <View style={[styles.fieldWrap, style]}>
      <Text style={[styles.fieldLabel, { color: palette.textSecondary }]}>
        {label}
      </Text>
      <View
        style={[
          styles.inputBox,
          {
            backgroundColor: palette.surfaceMuted,
            borderColor: error
              ? palette.danger
              : focused
                ? palette.accentText
                : palette.border,
          },
          multiline && styles.inputBoxMultiline,
        ]}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={palette.textMuted}
          keyboardType={keyboardType}
          secureTextEntry={secureTextEntry}
          autoCapitalize={autoCapitalize}
          multiline={multiline}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={[
            styles.input,
            { color: palette.text },
            ltr ? styles.inputLtr : styles.inputRtl,
            multiline && styles.inputMultiline,
          ]}
          {...rest}
        />
        {unit ? (
          <Text style={[styles.unit, { color: palette.textMuted }]}>{unit}</Text>
        ) : null}
        {rightAccessory}
      </View>
      {error ? (
        <Text style={[styles.fieldError, { color: palette.danger }]}>
          {error}
        </Text>
      ) : hint ? (
        <Text style={[styles.fieldHint, { color: palette.textMuted }]}>
          {hint}
        </Text>
      ) : null}
    </View>
  );
}

export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const { palette } = useAppTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor: selected ? palette.citron : palette.surfaceElevated,
          borderColor: selected ? palette.citron : palette.border,
        },
        pressed && styles.chipPressed,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={15}
          color={selected ? palette.textOnCitron : palette.textSecondary}
        />
      ) : null}
      <Text
        style={[
          styles.chipText,
          {
            color: selected ? palette.textOnCitron : palette.textSecondary,
            fontFamily: selected ? Fonts.bold : Fonts.medium,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function SectionHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  const { palette } = useAppTheme();

  return (
    <View style={styles.sectionHeader}>
      <View style={styles.sectionHeaderText}>
        {eyebrow ? (
          <Text style={[styles.eyebrow, { color: palette.textMuted }]}>
            {eyebrow}
          </Text>
        ) : null}
        <Text style={[styles.sectionTitle, { color: palette.text }]}>
          {title}
        </Text>
      </View>
      {action}
    </View>
  );
}

export function StatTile({
  label,
  value,
  sub,
  accent = false,
}: {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
}) {
  const { palette, isDark } = useAppTheme();

  return (
    <View
      style={[
        styles.statTile,
        {
          backgroundColor: palette.surfaceMuted,
          borderColor: accent && !isDark ? palette.accentBorder : palette.border,
        },
      ]}
    >
      <Text style={[styles.statLabel, { color: palette.textMuted }]}>
        {label}
      </Text>
      <Text
        style={[
          styles.statValue,
          { color: accent ? palette.accentText : palette.text },
        ]}
      >
        {value}
      </Text>
      {sub ? (
        <Text style={[styles.statSub, { color: palette.textSecondary }]}>
          {sub}
        </Text>
      ) : null}
    </View>
  );
}

export function NoticeBanner({
  tone = "error",
  title,
  message,
  actionLabel,
  onAction,
}: {
  tone?: "error" | "warning" | "success" | "info";
  title?: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { palette } = useAppTheme();

  const cfg = {
    error: {
      bg: palette.dangerSoft,
      border: palette.dangerBorder,
      color: palette.danger,
      icon: "alert-circle-outline" as const,
    },
    warning: {
      bg: palette.warningSoft,
      border: palette.warningBorder,
      color: palette.warning,
      icon: "refresh-circle-outline" as const,
    },
    success: {
      bg: palette.positiveSoft,
      border: palette.positiveBorder,
      color: palette.positive,
      icon: "checkmark-circle-outline" as const,
    },
    info: {
      bg: palette.accentBg,
      border: palette.accentBorder,
      color: palette.accentText,
      icon: "sparkles-outline" as const,
    },
  }[tone];

  return (
    <View
      style={[
        styles.banner,
        { backgroundColor: cfg.bg, borderColor: cfg.border },
      ]}
    >
      <Ionicons
        name={cfg.icon}
        size={20}
        color={cfg.color}
        style={styles.bannerIcon}
      />
      <View style={styles.bannerContent}>
        {title ? (
          <Text style={[styles.bannerTitle, { color: cfg.color }]}>
            {title}
          </Text>
        ) : null}
        <Text style={[styles.bannerMessage, { color: palette.text }]}>
          {message}
        </Text>
        {actionLabel && onAction ? (
          <Pressable onPress={onAction} style={styles.bannerAction}>
            <Text style={[styles.bannerActionText, { color: cfg.color }]}>
              {actionLabel}
            </Text>
            <Ionicons name="arrow-back" size={14} color={cfg.color} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  message,
  actionLabel,
  onAction,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  const { palette } = useAppTheme();

  return (
    <Card style={styles.emptyCard}>
      <View
        style={[
          styles.emptyIconWrap,
          {
            backgroundColor: palette.accentBg,
            borderColor: palette.accentBorder,
          },
        ]}
      >
        <Ionicons name={icon} size={26} color={palette.accentText} />
      </View>
      <Text style={[styles.emptyTitle, { color: palette.text }]}>{title}</Text>
      <Text style={[styles.emptyMessage, { color: palette.textSecondary }]}>
        {message}
      </Text>
      {actionLabel && onAction ? (
        <Button
          label={actionLabel}
          onPress={onAction}
          compact
          style={styles.emptyBtn}
        />
      ) : null}
    </Card>
  );
}

export function ConsistencyStrip({
  days,
  streak,
}: {
  days: DayConsistency[];
  streak: number;
}) {
  const { palette } = useAppTheme();
  const loggedCount = days.filter((d) => d.logged).length;

  return (
    <Card>
      <View style={styles.stripTop}>
        <View style={styles.stripTitleWrap}>
          <Text style={[styles.eyebrow, { color: palette.textMuted }]}>
            ۷ روز اخیر
          </Text>
          <Text style={[styles.stripTitle, { color: palette.text }]}>
            {toFaDigits(loggedCount)} روز از {toFaDigits(days.length)} روز ثبت شده
          </Text>
        </View>
        <View
          style={[
            styles.streakPill,
            {
              backgroundColor:
                streak > 0 ? palette.citron : palette.surfaceElevated,
              borderColor: streak > 0 ? palette.citron : palette.border,
            },
          ]}
        >
          <Ionicons
            name="flame-outline"
            size={14}
            color={streak > 0 ? palette.textOnCitron : palette.textMuted}
          />
          <Text
            style={[
              styles.streakText,
              {
                color: streak > 0 ? palette.textOnCitron : palette.textSecondary,
              },
            ]}
          >
            {streak > 0 ? `${toFaDigits(streak)} روز پیاپی` : "شروع از امروز"}
          </Text>
        </View>
      </View>

      <View style={styles.stripRow}>
        {days.map((d) => (
          <View key={d.key} style={styles.dayCol}>
            <Text style={[styles.dayWeekday, { color: palette.textMuted }]}>
              {d.weekday}
            </Text>
            <View
              style={[
                styles.dayDot,
                {
                  backgroundColor: d.logged
                    ? palette.citron
                    : palette.surfaceMuted,
                  borderColor: d.logged
                    ? palette.citron
                    : d.isToday
                      ? palette.accentText
                      : palette.border,
                  borderWidth: d.isToday && !d.logged ? 1.5 : 1,
                },
              ]}
            >
              {d.logged ? (
                <Ionicons
                  name="checkmark"
                  size={15}
                  color={palette.textOnCitron}
                />
              ) : (
                <Text
                  style={[
                    styles.dayNum,
                    { color: d.isToday ? palette.accentText : palette.textMuted },
                  ]}
                >
                  {d.dayNum}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </Card>
  );
}

export function SheetModal({
  visible,
  title,
  subtitle,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const { palette } = useAppTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={[styles.modalBackdrop, { backgroundColor: palette.overlay }]}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <View
          style={[
            styles.sheetBox,
            {
              backgroundColor: palette.surface,
              borderColor: palette.borderStrong,
            },
          ]}
        >
          <View
            style={[
              styles.sheetHeader,
              { borderBottomColor: palette.border },
            ]}
          >
            <View style={styles.sheetHeaderText}>
              <Text style={[styles.sheetTitle, { color: palette.text }]}>
                {title}
              </Text>
              {subtitle ? (
                <Text
                  style={[
                    styles.sheetSubtitle,
                    { color: palette.textSecondary },
                  ]}
                >
                  {subtitle}
                </Text>
              ) : null}
            </View>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="بستن"
              style={[
                styles.closeBtn,
                { backgroundColor: palette.surfaceElevated },
              ]}
            >
              <Ionicons name="close" size={20} color={palette.text} />
            </Pressable>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetBody}
          >
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

export function ThemeToggleButton() {
  const { isDark, palette, toggleMode } = useAppTheme();
  return (
    <Pressable
      onPress={toggleMode}
      accessibilityRole="button"
      accessibilityLabel={isDark ? "تغییر به حالت روشن" : "تغییر به حالت تیره"}
      style={[
        styles.themeBtn,
        {
          backgroundColor: palette.surface,
          borderColor: palette.border,
        },
      ]}
    >
      <Ionicons
        name={isDark ? "sunny-outline" : "moon-outline"}
        size={18}
        color={palette.text}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.md,
    gap: Spacing.sm,
  },

  btn: {
    minHeight: 48,
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  btnCompact: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: Radii.sm,
  },
  btnInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  btnPressed: {
    opacity: 0.84,
  },
  btnDisabled: {
    opacity: 0.48,
  },
  btnText: {
    fontFamily: Fonts.bold,
    fontSize: 14.5,
  },
  btnTextCompact: {
    fontSize: 13,
  },

  fieldWrap: {
    gap: 6,
  },
  fieldLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 12.5,
    textAlign: "right",
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: Radii.md,
    paddingHorizontal: 13,
    minHeight: 48,
    gap: 8,
  },
  inputBoxMultiline: {
    minHeight: 84,
    alignItems: "flex-start",
    paddingVertical: 10,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: Fonts.regular,
    fontSize: 14.5,
    paddingVertical: 9,
  },
  inputRtl: {
    textAlign: "right",
    writingDirection: "rtl",
  },
  inputLtr: {
    textAlign: "left",
    writingDirection: "ltr",
  },
  inputMultiline: {
    paddingVertical: 2,
    textAlignVertical: "top",
    minHeight: 62,
  },
  unit: {
    fontFamily: Fonts.semibold,
    fontSize: 12.5,
  },
  fieldError: {
    fontFamily: Fonts.medium,
    fontSize: 12,
    textAlign: "right",
  },
  fieldHint: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    textAlign: "right",
  },

  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  chipPressed: {
    opacity: 0.85,
  },
  chipText: {
    fontSize: 13,
  },

  sectionHeader: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  sectionHeaderText: {
    flex: 1,
    gap: 2,
  },
  eyebrow: {
    fontFamily: Fonts.semibold,
    fontSize: 11.5,
    textAlign: "right",
  },
  sectionTitle: {
    fontFamily: Fonts.extrabold,
    fontSize: 19,
    textAlign: "right",
  },

  statTile: {
    flex: 1,
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 12,
    gap: 3,
  },
  statLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 11.5,
    textAlign: "right",
  },
  statValue: {
    fontFamily: Fonts.extrabold,
    fontSize: 21,
    textAlign: "right",
  },
  statSub: {
    fontFamily: Fonts.regular,
    fontSize: 12,
    textAlign: "right",
  },

  banner: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 14,
  },
  bannerIcon: {
    marginTop: 2,
  },
  bannerContent: {
    flex: 1,
    gap: 4,
  },
  bannerTitle: {
    fontFamily: Fonts.bold,
    fontSize: 13.5,
    textAlign: "right",
  },
  bannerMessage: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: "right",
  },
  bannerAction: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    marginTop: 4,
    alignSelf: "flex-start",
  },
  bannerActionText: {
    fontFamily: Fonts.bold,
    fontSize: 13,
  },

  emptyCard: {
    alignItems: "center",
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
    gap: 8,
  },
  emptyIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 26,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    fontFamily: Fonts.bold,
    fontSize: 16.5,
    textAlign: "center",
  },
  emptyMessage: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    lineHeight: 22,
    textAlign: "center",
    maxWidth: 330,
  },
  emptyBtn: {
    marginTop: 8,
  },

  stripTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.sm,
  },
  stripTitleWrap: {
    flex: 1,
  },
  stripTitle: {
    fontFamily: Fonts.bold,
    fontSize: 15,
    marginTop: 2,
    textAlign: "right",
  },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: Radii.pill,
    borderWidth: 1,
  },
  streakText: {
    fontFamily: Fonts.bold,
    fontSize: 12,
  },
  stripRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 6,
  },
  dayCol: {
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  dayWeekday: {
    fontFamily: Fonts.semibold,
    fontSize: 11.5,
  },
  dayDot: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  dayNum: {
    fontFamily: Fonts.semibold,
    fontSize: 12,
  },

  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.md,
  },
  sheetBox: {
    width: "100%",
    maxWidth: Layout.maxContentWidth,
    maxHeight: "88%",
    borderRadius: Radii.lg,
    borderWidth: 1,
    overflow: "hidden",
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: Spacing.md,
    paddingTop: Spacing.md,
    paddingBottom: 12,
    borderBottomWidth: 1,
    gap: Spacing.sm,
  },
  sheetHeaderText: {
    flex: 1,
    gap: 2,
  },
  sheetTitle: {
    fontFamily: Fonts.bold,
    fontSize: 17.5,
    textAlign: "right",
  },
  sheetSubtitle: {
    fontFamily: Fonts.regular,
    fontSize: 12.5,
    textAlign: "right",
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  sheetBody: {
    padding: Spacing.md,
    gap: Spacing.md,
  },
  themeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
