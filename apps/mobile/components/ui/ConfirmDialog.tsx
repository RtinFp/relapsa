import { Modal, Pressable, StyleSheet, Text, View } from "react-native";

import { Fonts, Radii, Spacing } from "@/constants/theme";
import { useAppTheme } from "@/lib/theme";
import { Button } from "./Primitives";

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = "حذف",
  cancelLabel = "انصراف",
  busy = false,
  onConfirm,
  onCancel,
}: {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const { palette } = useAppTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={[styles.backdrop, { backgroundColor: palette.overlay }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCancel} />
        <View
          style={[
            styles.box,
            {
              backgroundColor: palette.surface,
              borderColor: palette.borderStrong,
            },
          ]}
        >
          <Text style={[styles.title, { color: palette.text }]}>{title}</Text>
          <Text style={[styles.message, { color: palette.textSecondary }]}>
            {message}
          </Text>
          <View style={styles.actions}>
            <Button
              label={cancelLabel}
              variant="secondary"
              compact
              onPress={onCancel}
              disabled={busy}
              style={styles.actionBtn}
            />
            <Button
              label={confirmLabel}
              variant="danger"
              compact
              busy={busy}
              onPress={onConfirm}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.lg,
  },
  box: {
    width: "100%",
    maxWidth: 380,
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.lg,
    gap: 10,
  },
  title: {
    fontFamily: Fonts.bold,
    fontSize: 17.5,
    textAlign: "right",
  },
  message: {
    fontFamily: Fonts.regular,
    fontSize: 13.5,
    lineHeight: 21,
    textAlign: "right",
  },
  actions: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginTop: 8,
  },
  actionBtn: {
    flex: 1,
  },
});
