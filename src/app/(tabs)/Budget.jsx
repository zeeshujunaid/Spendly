import React from "react";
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
  overallBudget,
  categoryBudgets,
} from "../components/staticData";
import ProgressBar from "../components/Progessbar";

const statusOf = (p) => {
  if (p >= 100) return { label: "Limit reached", color: colors.danger };
  if (p >= 80) return { label: "80% alert", color: colors.warn };
  if (p >= 50) return { label: "50% used", color: colors.info };
  return { label: "On track", color: colors.primary };
};

export default function BudgetScreen() {
  const pct = Math.round((overallBudget.spent / overallBudget.limit) * 100);
  const st = statusOf(pct);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <Text style={styles.title}>Budget</Text>
          <TouchableOpacity style={styles.edit}>
            <MaterialCommunityIcons
              name="pencil"
              size={16}
              color={colors.primaryDark}
            />
            <Text style={styles.editText}>Edit</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>December Budget</Text>
          <Text style={styles.heroValue}>
            {fmt(overallBudget.limit - overallBudget.spent)}
          </Text>
          <Text style={styles.heroSub}>
            remaining of {fmt(overallBudget.limit)}
          </Text>
          <View style={{ marginTop: 14 }}>
            <ProgressBar percent={pct} color="#fff" />
          </View>
          <View style={styles.heroRow}>
            <Text style={styles.heroSub}>Spent {fmt(overallBudget.spent)}</Text>
            <Text style={[styles.badge, { backgroundColor: st.color }]}>
              {pct}% • {st.label}
            </Text>
          </View>
        </View>

        <View style={styles.alertBox}>
          <MaterialCommunityIcons
            name="bell-ring-outline"
            size={22}
            color={colors.warn}
          />
          <Text style={styles.alertText}>
            Alerts on: 50%, 80% aur 100% budget use hone par notification
            milegi.
          </Text>
        </View>

        <Text style={styles.section}>Category Budgets</Text>
        {categoryBudgets.map((b) => {
          const cat = getCategory(b.category);
          const p = Math.round((b.spent / b.limit) * 100);
          const s = statusOf(p);
          return (
            <View key={b.category} style={styles.card}>
              <View style={styles.cardTop}>
                <View
                  style={[styles.icon, { backgroundColor: cat.color + "20" }]}
                >
                  <MaterialCommunityIcons
                    name={cat.icon}
                    size={20}
                    color={cat.color}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.catName}>{b.category}</Text>
                  <Text style={styles.catSub}>
                    {fmt(b.spent)} / {fmt(b.limit)}
                  </Text>
                </View>
                <Text style={[styles.pct, { color: s.color }]}>{p}%</Text>
              </View>
              <ProgressBar percent={p} />
              <Text style={[styles.status, { color: s.color }]}>{s.label}</Text>
            </View>
          );
        })}

        <TouchableOpacity style={styles.addBtn}>
          <MaterialCommunityIcons
            name="plus"
            size={20}
            color={colors.primaryDark}
          />
          <Text style={styles.addText}>Add category budget</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 20, paddingBottom: 40 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: { fontSize: 26, fontWeight: "800", color: colors.text },
  edit: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.primarySoft,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 20,
  },
  editText: { color: colors.primaryDark, fontWeight: "700", fontSize: 13 },
  hero: { backgroundColor: colors.primaryDark, borderRadius: 24, padding: 22 },
  heroLabel: { color: "#A7F3D0", fontSize: 13 },
  heroValue: { color: "#fff", fontSize: 32, fontWeight: "800", marginTop: 6 },
  heroSub: { color: "#D1FAE5", fontSize: 12 },
  heroRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
  },
  badge: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    overflow: "hidden",
  },
  alertBox: {
    flexDirection: "row",
    gap: 10,
    alignItems: "center",
    backgroundColor: "#FEF3C7",
    padding: 14,
    borderRadius: 16,
    marginTop: 16,
  },
  alertText: { flex: 1, color: "#92400E", fontSize: 12.5 },
  section: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginTop: 24,
    marginBottom: 12,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  cardTop: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  catName: { fontSize: 15, fontWeight: "700", color: colors.text },
  catSub: { fontSize: 12, color: colors.muted, marginTop: 2 },
  pct: { fontSize: 16, fontWeight: "800" },
  status: { fontSize: 12, fontWeight: "600" },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: colors.primary,
  },
  addText: { color: colors.primaryDark, fontWeight: "700" },
});
