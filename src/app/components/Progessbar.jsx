import React from "react";
import { View, StyleSheet } from "react-native";
import { colors } from "../constant/theme";

export default function ProgressBar({ percent, color }) {
  const p = Math.min(Math.max(percent, 0), 100);
  const barColor =
    color ||
    (percent >= 100
      ? colors.danger
      : percent >= 80
        ? colors.warn
        : colors.primary);
  return (
    <View style={styles.track}>
      <View
        style={[styles.fill, { width: `${p}%`, backgroundColor: barColor }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    height: 8,
    borderRadius: 8,
    backgroundColor: colors.border,
    overflow: "hidden",
  },
  fill: { height: "100%", borderRadius: 8 },
});
