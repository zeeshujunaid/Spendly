import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
} from "react-native";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Income", value: "income" },
  { label: "Online Expenses", value: "online" },
  { label: "Cash Expenses", value: "cash" },
];

export default function Filters({ filters, onChange }) {
  const selectedFilter = filters || "all";

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {FILTERS.map((item) => {
        const isActive = selectedFilter === item.value;

        return (
          <TouchableOpacity
            key={item.value}
            activeOpacity={0.8}
            onPress={() => onChange(item.value)}
            style={[styles.filterButton, isActive && styles.activeButton]}
          >
            <Text style={[styles.filterText, isActive && styles.activeText]}>
              {item.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 10,
    paddingVertical: 8,
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: "#F3F4F6",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  activeButton: {
    backgroundColor: "#B9F36A",
    borderColor: "#B9F36A",
  },
  filterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  activeText: {
    color: "#17210D",
  },
});
