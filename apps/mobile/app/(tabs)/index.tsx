import { Pressable, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { useAuth } from "@/lib/auth";

export default function HomeScreen() {
  const { user, signOut } = useAuth();

  async function onLogout() {
    await signOut();
    router.replace("/(auth)/login");
  }

  return (
    <View style={styles.wrap}>
      <Text style={styles.brand}>Relapsa</Text>
      <Text style={styles.sub}>Today</Text>
      <Text style={styles.meta}>{user?.email ?? "—"}</Text>
      <Text style={styles.hint}>Daily dashboard is not connected yet.</Text>

      <Pressable style={styles.btn} onPress={onLogout}>
        <Text style={styles.btnText}>Log out</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, padding: 24, gap: 12 },
  brand: { fontSize: 32, fontWeight: "700", marginTop: 12 },
  sub: { fontSize: 16, opacity: 0.7 },
  meta: { fontSize: 14 },
  hint: { marginTop: 8, opacity: 0.65 },
  btn: {
    marginTop: 12,
    backgroundColor: "#1a1a1a",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
  },
  btnText: { color: "#fff", fontWeight: "600" },
});
