import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constant/theme";
import {
  fmt,
  getCategory,
  analytics,
  categoryBreakdown,
} from "../components/staticData";
import ProgressBar from "../components/Progessbar";

const periods = [
  { key: "week", label: "Weekly" },
  { key: "month", label: "Monthly" },
  { key: "year", label: "Yearly" },
];

const CHART_H = 140;

export default function AnalyticsScreen() {
  const [period, setPeriod] = useState("month");
  const d = analytics[period];
  const totalIncome = d.income.reduce((a, b) => a + b, 0);
  const totalExpense = d.expense.reduce((a, b) => a + b, 0);
  const max = Math.max(...d.income, ...d.expense, 1);
  const catTotal = categoryBreakdown.reduce((s, c) => s + c.amount, 0);
  const sortedCats = [...categoryBreakdown].sort((a, b) => b.amount - a.amount);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Analytics</Text>

        <View style={styles.segment}>
          {periods.map((p) => (
            <TouchableOpacity
              key={p.key}
              onPress={() => setPeriod(p.key)}
              style={[styles.segBtn, period === p.key && styles.segActive]}
            >
              <Text
                style={[styles.segText, period === p.key && { color: "#fff" }]}
              >
                {p.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.statsRow}>
          <View style={[styles.stat, { backgroundColor: colors.primarySoft }]}>
            <Text style={styles.statLabel}>Total Savings</Text>
            <Text style={[styles.statValue, { color: colors.primaryDark }]}>
              {fmt(totalIncome - totalExpense)}
            </Text>
          </View>
          <View style={[styles.stat, { backgroundColor: "#FEE2E2" }]}>
            <Text style={styles.statLabel}>Total Spent</Text>
            <Text style={[styles.statValue, { color: colors.danger }]}>
              {fmt(totalExpense)}
            </Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Income vs Expenses</Text>
          <View style={styles.legend}>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: colors.primary }]} />
              <Text style={styles.legendText}>Income</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.dot, { backgroundColor: colors.danger }]} />
              <Text style={styles.legendText}>Expense</Text>
            </View>
          </View>
          <View style={styles.chart}>
            {d.labels.map((l, i) => (
              <View key={l} style={styles.group}>
                <View style={styles.bars}>
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max((d.income[i] / max) * CHART_H, 3),
                        backgroundColor: colors.primary,
                      },
                    ]}
                  />
                  <View
                    style={[
                      styles.bar,
                      {
                        height: Math.max((d.expense[i] / max) * CHART_H, 3),
                        backgroundColor: colors.danger,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.barLabel}>{l}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.infoRow}>
          <View style={styles.infoCard}>
            <MaterialCommunityIcons name="fire" size={24} color={colors.warn} />
            <Text style={styles.infoLabel}>Highest spending</Text>
            <Text style={styles.infoValue}>{d.topDay}</Text>
          </View>
          <View style={styles.infoCard}>
            <MaterialCommunityIcons
              name="trending-down"
              size={24}
              color={colors.primary}
            />
            <Text style={styles.infoLabel}>vs last month</Text>
            <Text style={styles.infoValue}>-12% spending</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Category Breakdown</Text>
          {sortedCats.map((c) => {
            const cat = getCategory(c.name);
            const p = Math.round((c.amount / catTotal) * 100);
            return (
              <View key={c.name} style={styles.catRow}>
                <View style={styles.catHead}>
                  <View style={styles.catLeft}>
                    <MaterialCommunityIcons
                      name={cat.icon}
                      size={18}
                      color={cat.color}
                    />
                    <Text style={styles.catName}>{c.name}</Text>
                  </View>
                  <Text style={styles.catAmt}>
                    {fmt(c.amount)} • {p}%
                  </Text>
                </View>
                <ProgressBar percent={p} color={cat.color} />
              </View>
            );
          })}
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Month-to-Month</Text>
          <View style={styles.compare}>
            <View style={styles.cmpCol}>
              <Text style={styles.cmpLabel}>November</Text>
              <Text style={styles.cmpValue}>{fmt(96000)}</Text>
            </View>
            <MaterialCommunityIcons
              name="arrow-right"
              size={22}
              color={colors.muted}
            />
            <View style={styles.cmpCol}>
              <Text style={styles.cmpLabel}>December</Text>
              <Text style={[styles.cmpValue, { color: colors.primaryDark }]}>
                {fmt(52000)}
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 20, paddingBottom: 40 },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 16,
  },
  segment: {
    flexDirection: "row",
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 4,
  },
  segBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  segActive: { backgroundColor: colors.primary },
  segText: { fontWeight: "700", color: colors.muted, fontSize: 13 },
  statsRow: { flexDirection: "row", gap: 12, marginTop: 16 },
  stat: { flex: 1, padding: 16, borderRadius: 18 },
  statLabel: { fontSize: 12, color: colors.muted },
  statValue: { fontSize: 17, fontWeight: "800", marginTop: 4 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    marginTop: 16,
    gap: 12,
  },
  cardTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
  legend: { flexDirection: "row", gap: 16 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 6 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12, color: colors.muted },
  chart: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "flex-end",
    height: CHART_H + 28,
  },
  group: { alignItems: "center", flex: 1 },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 3,
    height: CHART_H,
  },
  bar: { width: 9, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  barLabel: { fontSize: 11, color: colors.muted, marginTop: 6 },
  infoRow: { flexDirection: "row", gap: 12, marginTop: 16 },
  infoCard: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    gap: 4,
  },
  infoLabel: { fontSize: 12, color: colors.muted },
  infoValue: { fontSize: 14, fontWeight: "700", color: colors.text },
  catRow: { gap: 6 },
  catHead: { flexDirection: "row", justifyContent: "space-between" },
  catLeft: { flexDirection: "row", alignItems: "center", gap: 6 },
  catName: { fontSize: 14, fontWeight: "600", color: colors.text },
  catAmt: { fontSize: 12, color: colors.muted },
  compare: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  cmpCol: { alignItems: "center" },
  cmpLabel: { fontSize: 12, color: colors.muted },
  cmpValue: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginTop: 4,
  },
});
