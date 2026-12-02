import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

// options: [{ key: 'personal', label: 'Personal', icon: 'account', color: '#10B981' }, ...]
export default function Segmented({ options, value, onChange }) {
  return (
    <View style={styles.wrap}>
      {options.map((o) => {
        const active = value === o.key;
        return (
          <TouchableOpacity
            key={o.key}
            activeOpacity={0.8}
            onPress={() => onChange(o.key)}
            style={[
              styles.btn,
              active && { backgroundColor: o.color || "#10B981" },
            ]}
          >
            {o.icon ? (
              <MaterialCommunityIcons
                name={o.icon}
                size={18}
                color={active ? "#fff" : "#64748B"}
              />
            ) : null}
            <Text style={[styles.text, active && { color: "#fff" }]}>
              {o.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 4,
  },
  btn: {
    flex: 1,
    flexDirection: "row",
    gap: 6,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    borderRadius: 12,
  },
  text: { fontWeight: "700", color: "#64748B", fontSize: 14 },
});
