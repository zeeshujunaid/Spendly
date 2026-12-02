import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const meta = {
  Grocery: { icon: "cart", color: "#10B981" },
  Food: { icon: "food", color: "#F97316" },
  Transport: { icon: "car", color: "#3B82F6" },
  Bills: { icon: "receipt", color: "#8B5CF6" },
  Shopping: { icon: "shopping", color: "#EC4899" },
  Health: { icon: "heart-pulse", color: "#EF4444" },
  Education: { icon: "school", color: "#14B8A6" },
  Fun: { icon: "gamepad-variant", color: "#F59E0B" },
};

// item: { title: 'Grocery', category: 'Grocery', amount: 250, time: 'Today', by?: 'Mom' }
export default function ExpenseRow({ item }) {
  const m = meta[item.category] || meta.Food;
  return (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: m.color + "20" }]}>
        <MaterialCommunityIcons name={m.icon} size={22} color={m.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.sub}>
          {item.category}
          {item.by ? ` • ${item.by}` : ""} • {item.time}
        </Text>
      </View>
      <Text style={styles.amount}>${item.amount}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 15, fontWeight: "700", color: "#0F172A" },
  sub: { fontSize: 12, color: "#64748B", marginTop: 2 },
  amount: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
});
