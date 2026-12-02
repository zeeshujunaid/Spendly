import React, { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Segmented from "../components/Segmented";
import ExpenseRow from "../components/ExpenseRow";

// Static data
const personal = [
  {
    id: "p1",
    title: "Grocery",
    category: "Grocery",
    amount: 250,
    time: "10:30 AM",
    day: "Today",
  },
  {
    id: "p2",
    title: "Uber Ride",
    category: "Transport",
    amount: 12,
    time: "8:15 AM",
    day: "Today",
  },
  {
    id: "p3",
    title: "Lunch",
    category: "Food",
    amount: 18,
    time: "1:00 PM",
    day: "Yesterday",
  },
  {
    id: "p4",
    title: "New Shoes",
    category: "Shopping",
    amount: 95,
    time: "5:40 PM",
    day: "Yesterday",
  },
  {
    id: "p5",
    title: "Pharmacy",
    category: "Health",
    amount: 22,
    time: "11:10 AM",
    day: "30 Nov",
  },
  {
    id: "p6",
    title: "Online Course",
    category: "Education",
    amount: 45,
    time: "9:00 PM",
    day: "30 Nov",
  },
];
const family = [
  {
    id: "f1",
    title: "Electricity Bill",
    category: "Bills",
    amount: 80,
    by: "Dad",
    time: "9:00 AM",
    day: "Today",
  },
  {
    id: "f2",
    title: "Groceries",
    category: "Grocery",
    amount: 50,
    by: "Mom",
    time: "11:30 AM",
    day: "Today",
  },
  {
    id: "f3",
    title: "Internet Bill",
    category: "Bills",
    amount: 20,
    by: "You",
    time: "4:00 PM",
    day: "Yesterday",
  },
  {
    id: "f4",
    title: "Pizza Night",
    category: "Food",
    amount: 10,
    by: "Brother",
    time: "8:30 PM",
    day: "Yesterday",
  },
  {
    id: "f5",
    title: "Car Fuel",
    category: "Transport",
    amount: 45,
    by: "Dad",
    time: "2:00 PM",
    day: "30 Nov",
  },
];

const options = [
  { key: "personal", label: "Personal", icon: "account", color: "#10B981" },
  { key: "family", label: "Family", icon: "account-group", color: "#6366F1" },
];

export default function Activity() {
  const [scope, setScope] = useState("personal");
  const list = scope === "personal" ? personal : family;
  const total = list.reduce((s, i) => s + i.amount, 0);

  const groups = list.reduce((acc, item) => {
    (acc[item.day] = acc[item.day] || []).push(item);
    return acc;
  }, {});

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.top}>
        <Text style={styles.title}>Activity</Text>
        <Segmented options={options} value={scope} onChange={setScope} />
        <View style={styles.totalCard}>
          <Text style={styles.totalLabel}>
            {scope === "personal"
              ? "Your personal spending"
              : "Junaid Family spending"}
          </Text>
          <Text style={styles.totalValue}>${total}</Text>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        {Object.keys(groups).map((day) => (
          <View key={day}>
            <Text style={styles.day}>{day}</Text>
            {groups[day].map((item) => (
              <ExpenseRow key={item.id} item={item} />
            ))}
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F6F8FA" },
  top: { paddingHorizontal: 20, paddingTop: 12, gap: 14 },
  title: { fontSize: 26, fontWeight: "800", color: "#0F172A" },
  totalCard: { backgroundColor: "#047857", borderRadius: 18, padding: 16 },
  totalLabel: { color: "#A7F3D0", fontSize: 12 },
  totalValue: { color: "#fff", fontSize: 28, fontWeight: "800", marginTop: 4 },
  list: { padding: 20, paddingBottom: 40 },
  day: {
    fontSize: 13,
    fontWeight: "800",
    color: "#64748B",
    marginBottom: 10,
    marginTop: 6,
    textTransform: "uppercase",
  },
});
