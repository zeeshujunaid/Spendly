import React from "react";
import { View, Text, StyleSheet } from "react-native";

// data: [{ label: 'Mon', value: 120 }, ...]
export default function BarChart({
  data = [],
  color = "#10B981",
  height = 130,
  prefix = "$",
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <View style={[styles.wrap, { height: height + 40 }]}>
      {data.map((d) => {
        const isMax = d.value === max;
        const h = Math.max((d.value / max) * height, 4);
        return (
          <View key={d.label} style={styles.col}>
            <Text style={[styles.value, { opacity: isMax ? 1 : 0 }]}>
              {prefix}
              {d.value}
            </Text>
            <View
              style={{
                width: 18,
                height: h,
                borderRadius: 6,
                backgroundColor: isMax ? color : color + "55",
              }}
            />
            <Text style={styles.label}>{d.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: "row", alignItems: "flex-end" },
  col: { flex: 1, alignItems: "center", justifyContent: "flex-end" },
  value: { fontSize: 11, fontWeight: "800", color: "#0F172A", marginBottom: 4 },
  label: { fontSize: 11, color: "#64748B", marginTop: 6 },
});
