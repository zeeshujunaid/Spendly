import React from "react";
import { View, StyleSheet } from "react-native";

export default function ProgressBar({ percent = 0, color, height = 8 }) {
  const p = Math.min(Math.max(percent, 0), 100);
  const barColor =
    color ||
    (percent >= 100 ? "#EF4444" : percent >= 80 ? "#F59E0B" : "#10B981");
  return (
    <View style={[styles.track, { height, borderRadius: height }]}>
      <View
        style={{
          width: `${p}%`,
          height: "100%",
          borderRadius: height,
          backgroundColor: barColor,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: { backgroundColor: "#E2E8F0", overflow: "hidden" },
});
