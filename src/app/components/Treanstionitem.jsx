import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constant/theme";
import { fmt, getCategory } from "../components/staticData";

export default function TransactionItem({ item }) {
  const cat = getCategory(item.category);
  const isIncome = item.type === "income";
  return (
    <View style={styles.row}>
      <View style={[styles.icon, { backgroundColor: cat.color + "20" }]}>
        <MaterialCommunityIcons name={cat.icon} size={22} color={cat.color} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.sub}>
          {item.category} • {item.method} • {item.date}
        </Text>
      </View>
      <Text
        style={[
          styles.amount,
          { color: isIncome ? colors.primary : colors.text },
        ]}
      >
        {isIncome ? "+" : "-"}
        {fmt(item.amount)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    padding: 12,
    borderRadius: 16,
    marginBottom: 10,
    gap: 12,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 15, fontWeight: "600", color: colors.text },
  sub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  amount: { fontSize: 14, fontWeight: "700" },
});
