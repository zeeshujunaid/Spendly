import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";

import Header from "../components/Header";
import ExpenseRow from "../components/ExpenseRow";
import Filters from "../components/Filters";
import Cards from "../components/Cards";

const recent = [
  { id: 1, title: "Grocery", category: "Grocery", amount: 250, time: "Today" },
  {
    id: 2,
    title: "Uber Ride",
    category: "Transport",
    amount: 12,
    time: "Today",
  },
  {
    id: 3,
    title: "Electricity Bill",
    category: "Bills",
    amount: 80,
    time: "Yesterday",
  },
  { id: 4, title: "Lunch", category: "Food", amount: 18, time: "Yesterday" },
];

export default function Home() {
  const router = useRouter();
  const [filters, setFilters] = useState("all");

  return (
    <View style={styles.screen}>
      {/* Fixed Header */}
      <Header />

      {/* Scrollable Content */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Cards */}
        <Cards />

        <View style={styles.body}>
          <Filters filters={filters} onChange={setFilters} />

          <View style={styles.rowBetween}>
            <Text style={styles.section}>Recent Expenses</Text>

            <TouchableOpacity onPress={() => router.push("/activity")}>
              <Text style={styles.link}>See all</Text>
            </TouchableOpacity>
          </View>

          {recent.map((r) => (
            <ExpenseRow key={r.id} item={r} />
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: "#F6F8FA",
  },

  content: {
    paddingBottom: 30,
  },

  body: {
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 16,
  },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  section: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0F172A",
  },

  link: {
    color: "#047857",
    fontWeight: "700",
  },
});
