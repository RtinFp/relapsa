import { Ionicons } from "@expo/vector-icons";
import { Redirect, Tabs } from "expo-router";
import { Platform, StyleSheet, View } from "react-native";

import { Fonts } from "@/constants/theme";
import { useAuth } from "@/lib/auth";
import { useAppTheme } from "@/lib/theme";

export default function TabLayout() {
  const { ready, user } = useAuth();
  const { palette, isDark } = useAppTheme();

  if (ready && !user) {
    return <Redirect href="/(auth)/login" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: palette.bg },
        tabBarActiveTintColor: palette.accentText,
        tabBarInactiveTintColor: palette.textMuted,
        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: palette.bg,
            borderTopColor: palette.border,
          },
        ],
        tabBarLabelStyle: styles.tabLabel,
        tabBarItemStyle: styles.tabItem,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "خانه",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name={focused ? "home" : "home-outline"}
              color={color}
              focused={focused}
              activeBg={isDark ? palette.accentBg : palette.citron}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="meals"
        options={{
          title: "وعده‌ها",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name={focused ? "restaurant" : "restaurant-outline"}
              color={color}
              focused={focused}
              activeBg={isDark ? palette.accentBg : palette.citron}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="activities"
        options={{
          title: "فعالیت",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name={focused ? "walk" : "walk-outline"}
              color={color}
              focused={focused}
              activeBg={isDark ? palette.accentBg : palette.citron}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="progress"
        options={{
          title: "پیشرفت",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name={focused ? "stats-chart" : "stats-chart-outline"}
              color={color}
              focused={focused}
              activeBg={isDark ? palette.accentBg : palette.citron}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "پروفایل",
          tabBarIcon: ({ color, focused }) => (
            <TabIcon
              name={focused ? "person" : "person-outline"}
              color={color}
              focused={focused}
              activeBg={isDark ? palette.accentBg : palette.citron}
            />
          ),
        }}
      />
    </Tabs>
  );
}

function TabIcon({
  name,
  color,
  focused,
  activeBg,
}: {
  name: keyof typeof Ionicons.glyphMap;
  color: unknown;
  focused: boolean;
  activeBg: string;
}) {
  const { palette } = useAppTheme();
  const resolved = typeof color === "string" ? color : palette.textMuted;
  return (
    <View
      style={[
        styles.iconWrap,
        focused && { backgroundColor: activeBg },
      ]}
    >
      <Ionicons name={name} size={20} color={resolved} />
    </View>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
    height: Platform.OS === "ios" ? 90 : 76,
    paddingTop: 6,
    paddingBottom: Platform.OS === "ios" ? 24 : 12,
  },
  tabLabel: {
    fontFamily: Fonts.semibold,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 3,
  },
  tabItem: {
    paddingVertical: 2,
  },
  iconWrap: {
    width: 38,
    height: 26,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
});
