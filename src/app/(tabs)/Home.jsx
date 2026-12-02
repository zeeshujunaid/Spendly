import { useRouter } from "expo-router";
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
  user,
  transactions,
  overallBudget,
  goals,
} from "../components/staticData";
import TransactionItem from "../components/Treanstionitem";
import ProgressBar from "../components/Progessbar";

export default function HomeScreen() {
  const router = useRouter();
  const income = transactions
    .filter((t) => t.type === "income")
    .reduce((s, t) => s + t.amount, 0);
  const expense = transactions
    .filter((t) => t.type === "expense")
    .reduce((s, t) => s + t.amount, 0);
  const pct = Math.round((overallBudget.spent / overallBudget.limit) * 100);
  const goal = goals[1];
  const goalPct = Math.round((goal.saved / goal.target) * 100);

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.hello}>Assalam o Alaikum,</Text>
            <Text style={styles.name}>{user.name} 👋</Text>
          </View>
          <TouchableOpacity
            style={styles.bell}
            onPress={() => router.push("/notifications")}
          >
            <MaterialCommunityIcons
              name="bell-outline"
              size={24}
              color={colors.text}
            />
            <View style={styles.dot} />
          </TouchableOpacity>
        </View>

        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balance}>{fmt(income - expense)}</Text>
          <View style={styles.row}>
            <View style={styles.pill}>
              <MaterialCommunityIcons
                name="arrow-down-circle"
                size={20}
                color="#fff"
              />
              <View>
                <Text style={styles.pillLabel}>Income</Text>
                <Text style={styles.pillValue}>{fmt(income)}</Text>
              </View>
            </View>
            <View style={styles.pill}>
              <MaterialCommunityIcons
                name="arrow-up-circle"
                size={20}
                color="#fff"
              />
              <View>
                <Text style={styles.pillLabel}>Expense</Text>
                <Text style={styles.pillValue}>{fmt(expense)}</Text>
              </View>
            </View>
          </View>
        </View>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/budget")}
        >
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>Monthly Budget</Text>
            <Text style={styles.pct}>{pct}% used</Text>
          </View>
          <ProgressBar percent={pct} />
          <Text style={styles.muted}>
            {fmt(overallBudget.limit - overallBudget.spent)} remaining of{" "}
            {fmt(overallBudget.limit)}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.card}
          onPress={() => router.push("/savings-goals")}
        >
          <View style={styles.cardHead}>
            <Text style={styles.cardTitle}>🎯 {goal.title}</Text>
            <Text style={styles.pct}>{goalPct}%</Text>
          </View>
          <ProgressBar percent={goalPct} color={goal.color} />
          <Text style={styles.muted}>
            {fmt(goal.saved)} saved of {fmt(goal.target)}
          </Text>
        </TouchableOpacity>

        <View style={styles.cardHead}>
          <Text style={styles.section}>Recent Transactions</Text>
          <TouchableOpacity onPress={() => router.push("/transactions")}>
            <Text style={styles.link}>See all</Text>
          </TouchableOpacity>
        </View>
        {transactions.slice(0, 5).map((t) => (
          <TransactionItem key={t.id} item={t} />
        ))}
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push("/add-transaction")}
      >
        <MaterialCommunityIcons name="plus" size={30} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 20, paddingBottom: 120 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  hello: { fontSize: 13, color: colors.muted },
  name: { fontSize: 22, fontWeight: "800", color: colors.text },
  bell: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    position: "absolute",
    top: 11,
    right: 12,
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: colors.danger,
  },
  balanceCard: {
    backgroundColor: colors.primaryDark,
    borderRadius: 24,
    padding: 22,
    marginBottom: 16,
  },
  balanceLabel: { color: "#A7F3D0", fontSize: 13 },
  balance: {
    color: "#fff",
    fontSize: 34,
    fontWeight: "800",
    marginVertical: 8,
  },
  row: { flexDirection: "row", gap: 12, marginTop: 8 },
  pill: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(255,255,255,0.15)",
    padding: 12,
    borderRadius: 16,
  },
  pillLabel: { color: "#A7F3D0", fontSize: 11 },
  pillValue: { color: "#fff", fontWeight: "700", fontSize: 13 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 16,
    gap: 10,
  },
  cardHead: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTitle: { fontSize: 15, fontWeight: "700", color: colors.text },
  pct: { fontSize: 13, fontWeight: "700", color: colors.primaryDark },
  muted: { fontSize: 12, color: colors.muted },
  section: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
    marginBottom: 12,
  },
  link: { color: colors.primaryDark, fontWeight: "700", marginBottom: 12 },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 24,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
});
