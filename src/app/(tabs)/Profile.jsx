import React, { useState } from "react";
import { View, Text, ScrollView, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import Segmented from "../components/Segmented";
import BarChart from "../components/BarChat";
import StackedBar from "../components/Stackbar";

// Static data
const options = [
  { key: "personal", label: "Personal", icon: "account", color: "#10B981" },
  { key: "family", label: "Family", icon: "account-group", color: "#6366F1" },
];

const data = {
  personal: {
    color: "#10B981",
    income: 2400,
    spent: 1240,
    avgDay: 41,
    topDay: "Saturday • $210",
    months: [
      { label: "Jul", value: 980 },
      { label: "Aug", value: 1120 },
      { label: "Sep", value: 1340 },
      { label: "Oct", value: 900 },
      { label: "Nov", value: 1150 },
      { label: "Dec", value: 1240 },
    ],
    categories: [
      { label: "Food", value: 420, color: "#F97316" },
      { label: "Shopping", value: 310, color: "#EC4899" },
      { label: "Transport", value: 260, color: "#3B82F6" },
      { label: "Bills", value: 150, color: "#8B5CF6" },
      { label: "Health", value: 100, color: "#EF4444" },
    ],
    tips: [
      {
        icon: "food",
        color: "#F97316",
        text: "Food aapki sabse badi category hai (34% of spending).",
      },
      {
        icon: "trending-up",
        color: "#EF4444",
        text: "Spending last month se 8% zyada hai.",
      },
      {
        icon: "piggy-bank",
        color: "#10B981",
        text: "Is rate par aap is mahine $1,160 save karoge.",
      },
    ],
  },
  family: {
    color: "#6366F1",
    income: 6500,
    spent: 3980,
    avgDay: 133,
    topDay: "Sunday • $640",
    months: [
      { label: "Jul", value: 3200 },
      { label: "Aug", value: 3450 },
      { label: "Sep", value: 3900 },
      { label: "Oct", value: 3100 },
      { label: "Nov", value: 3600 },
      { label: "Dec", value: 3980 },
    ],
    categories: [
      { label: "Bills", value: 1500, color: "#8B5CF6" },
      { label: "Grocery", value: 1100, color: "#10B981" },
      { label: "Food", value: 640, color: "#F97316" },
      { label: "Transport", value: 420, color: "#3B82F6" },
      { label: "Shopping", value: 320, color: "#EC4899" },
    ],
    tips: [
      {
        icon: "crown",
        color: "#F59E0B",
        text: "Dad family ka 36% kharch karta hai, sabse zyada.",
      },
      {
        icon: "alert",
        color: "#F59E0B",
        text: "Family budget ka 80% use ho chuka hai.",
      },
      {
        icon: "receipt",
        color: "#8B5CF6",
        text: "Bills sabse bada shared kharcha hain.",
      },
    ],
  },
};

const money = (n) => "$" + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

export default function Profile() {
  const [scope, setScope] = useState("personal");
  const d = data[scope];
  const saved = d.income - d.spent;
  const rate = Math.round((saved / d.income) * 100);

  const Stat = ({ icon, label, value, color }) => (
    <View style={styles.stat}>
      <MaterialCommunityIcons name={icon} size={22} color={color} />
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Insight</Text>
        <Segmented options={options} value={scope} onChange={setScope} />

        <View style={styles.statsRow}>
          <Stat
            icon="piggy-bank"
            label="Total savings"
            value={money(saved)}
            color="#10B981"
          />
          <Stat
            icon="percent"
            label="Saving rate"
            value={`${rate}%`}
            color="#3B82F6"
          />
        </View>
        <View style={styles.statsRow}>
          <Stat
            icon="calendar-today"
            label="Daily average"
            value={money(d.avgDay)}
            color="#8B5CF6"
          />
          <Stat
            icon="fire"
            label="Highest day"
            value={d.topDay}
            color="#F59E0B"
          />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Last 6 months</Text>
          <BarChart data={d.months} color={d.color} prefix="$" />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Where your money goes</Text>
          <StackedBar data={d.categories} />
        </View>

        <Text style={styles.section}>Smart tips</Text>
        {d.tips.map((t) => (
          <View key={t.text} style={styles.tip}>
            <View style={[styles.tipIcon, { backgroundColor: t.color + "20" }]}>
              <MaterialCommunityIcons name={t.icon} size={20} color={t.color} />
            </View>
            <Text style={styles.tipText}>{t.text}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F6F8FA" },
  container: { padding: 20, paddingBottom: 40, gap: 14 },
  title: { fontSize: 26, fontWeight: "800", color: "#0F172A" },
  statsRow: { flexDirection: "row", gap: 12 },
  stat: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 14,
    gap: 4,
  },
  statLabel: { fontSize: 12, color: "#64748B", marginTop: 4 },
  statValue: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  card: { backgroundColor: "#fff", borderRadius: 20, padding: 16, gap: 16 },
  cardTitle: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  section: { fontSize: 18, fontWeight: "800", color: "#0F172A", marginTop: 4 },
  tip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 16,
  },
  tipIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  tipText: { flex: 1, fontSize: 13.5, color: "#0F172A", fontWeight: "600" },
});
