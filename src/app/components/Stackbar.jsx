import React from "react";
import { View, Text, StyleSheet } from "react-native";

// data: [{ label: 'Food', value: 420, color: '#F97316' }, ...]
export default function StackedBar({ data = [] }) {
  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  return (
    <View style={{ gap: 14 }}>
      <View style={styles.bar}>
        {data.map((d) => (
          <View
            key={d.label}
            style={{ flex: d.value, backgroundColor: d.color }}
          />
        ))}
      </View>
      <View style={styles.legend}>
        {data.map((d) => (
          <View key={d.label} style={styles.item}>
            <View style={[styles.dot, { backgroundColor: d.color }]} />
            <Text style={styles.text}>
              {d.label} {Math.round((d.value / total) * 100)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    height: 18,
    borderRadius: 10,
    overflow: "hidden",
  },
  legend: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  item: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  text: { fontSize: 12, color: "#64748B", fontWeight: "600" },
});
