import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const icons = {
  Home: ["home", "home-outline"],
  Activity: ["clipboard-text-clock", "clipboard-text-clock-outline"],
  Family: ["account-group", "account-group-outline"],
  Insight: ["chart-areaspline", "chart-areaspline"],
};

export default function TabsLayout() {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: "#047857",
        tabBarInactiveTintColor: "#94A3B8",
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
        tabBarStyle: {
          height: 62 + insets.bottom,
          paddingBottom: insets.bottom + 6,
          paddingTop: 6,
          backgroundColor: "#fff",
          borderTopColor: "#E2E8F0",
        },
        tabBarIcon: ({ focused, color }) => {
          const pair = icons[route.name] || ["plus", "plus"];
          return (
            <MaterialCommunityIcons
              name={pair[focused ? 0 : 1]}
              size={24}
              color={color}
            />
          );
        },
      })}
    >
      <Tabs.Screen name="Home" options={{ title: "Home" }} />
      <Tabs.Screen name="Activity" options={{ title: "Activity" }} />

      {/* Center Add button: tab nahi kholta, modal kholta hai */}
      <Tabs.Screen
        name="Add"
        options={{
          title: "Add",
          tabBarButton: () => (
            <View style={styles.addWrap}>
              <TouchableOpacity
                activeOpacity={0.85}
                style={styles.addBtn}
                onPress={() => router.push("/add-expense")}
              >
                <MaterialCommunityIcons name="plus" size={30} color="#fff" />
              </TouchableOpacity>
            </View>
          ),
        }}
      />

      <Tabs.Screen name="Family" options={{ title: "Family" }} />
      <Tabs.Screen name="Profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  addWrap: { flex: 1, alignItems: "center", justifyContent: "center" },
  addBtn: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: "#10B981",
    alignItems: "center",
    justifyContent: "center",
    elevation: 5,
    shadowColor: "#047857",
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
