import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

// data: [{ label: 'Dad', value: 1450, color: '#6366F1' }, ...]  (auto sorted high -> low)
export default function HorizontalBars({
  data = [],
  prefix = "$",
  showCrown = false,
}) {
  const sorted = [...data].sort((a, b) => b.value - a.value);
  const max = Math.max(...sorted.map((d) => d.value), 1);
  return (
    <View style={{ gap: 14 }}>
      {sorted.map((d, i) => (
        <View key={d.label} style={{ gap: 6 }}>
          <View style={styles.row}>
            <View style={styles.left}>
              <Text style={styles.label}>{d.label}</Text>
              {showCrown && i === 0 ? (
                <MaterialCommunityIcons
                  name="crown"
                  size={16}
                  color="#F59E0B"
                />
              ) : null}
            </View>
            <Text style={styles.value}>
              {prefix}
              {d.value}
            </Text>
          </View>
          <View style={styles.track}>
            <View
              style={{
                width: `${(d.value / max) * 100}%`,
                height: "100%",
                borderRadius: 10,
                backgroundColor: d.color || "#10B981",
              }}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  left: { flexDirection: "row", alignItems: "center", gap: 6 },
  label: { fontSize: 14, fontWeight: "700", color: "#0F172A" },
  value: { fontSize: 13, fontWeight: "700", color: "#64748B" },
  track: {
    height: 12,
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
    overflow: "hidden",
  },
});
