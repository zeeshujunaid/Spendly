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
import HorizontalBars from "../components/HorizontalBar";
import StackedBar from "../components/Stackbar";
import ProgressBar from "../components/Progessbar";
import ExpenseRow from "../components/ExpenseRow";

// Static data
const members = [
  { label: "Dad", value: 1450, color: "#6366F1", top: "Electricity Bill" },
  { label: "Mom", value: 1200, color: "#EC4899", top: "Groceries" },
  { label: "You", value: 820, color: "#10B981", top: "Internet Bill" },
  { label: "Brother", value: 510, color: "#F59E0B", top: "Food" },
];
const categories = [
  { label: "Bills", value: 1500, color: "#8B5CF6" },
  { label: "Grocery", value: 1100, color: "#10B981" },
  { label: "Food", value: 640, color: "#F97316" },
  { label: "Transport", value: 420, color: "#3B82F6" },
  { label: "Shopping", value: 320, color: "#EC4899" },
];
const recent = [
  {
    id: 1,
    title: "Electricity Bill",
    category: "Bills",
    amount: 80,
    by: "Dad",
    time: "Today",
  },
  {
    id: 2,
    title: "Groceries",
    category: "Grocery",
    amount: 50,
    by: "Mom",
    time: "Today",
  },
  {
    id: 3,
    title: "Internet Bill",
    category: "Bills",
    amount: 20,
    by: "You",
    time: "Yesterday",
  },
];
const budget = 5000;

export default function Family() {
  const total = members.reduce((s, m) => s + m.value, 0);
  const pct = Math.round((total / budget) * 100);
  const top = [...members].sort((a, b) => b.value - a.value)[0];

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.titleRow}>
          <View>
            <Text style={styles.title}>Junaid Family</Text>
            <Text style={styles.sub}>4 members • December 2026</Text>
          </View>
          <TouchableOpacity style={styles.invite}>
            <MaterialCommunityIcons
              name="account-plus"
              size={18}
              color="#4F46E5"
            />
            <Text style={styles.inviteText}>Invite</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.hero}>
          <Text style={styles.heroLabel}>Total family expense</Text>
          <Text style={styles.heroValue}>${total}</Text>
          <View style={{ marginVertical: 12 }}>
            <ProgressBar percent={pct} color="#fff" height={10} />
          </View>
          <View style={styles.rowBetween}>
            <Text style={styles.heroSub}>
              ${budget - total} left of ${budget}
            </Text>
            <Text style={styles.heroSub}>{pct}% used</Text>
          </View>
        </View>

        <View style={styles.topBox}>
          <MaterialCommunityIcons name="crown" size={26} color="#F59E0B" />
          <Text style={styles.topText}>
            <Text style={{ fontWeight: "800" }}>{top.label}</Text> sabse zyada
            kharch kar raha hai: ${top.value} (
            {Math.round((top.value / total) * 100)}%)
          </Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Who spent the most?</Text>
          <HorizontalBars data={members} showCrown />
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Category-wise family spending</Text>
          <StackedBar data={categories} />
        </View>

        <Text style={styles.section}>Members</Text>
        {members.map((m) => (
          <View key={m.label} style={styles.member}>
            <View style={[styles.avatar, { backgroundColor: m.color }]}>
              <Text style={styles.avatarText}>{m.label[0]}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.mName}>{m.label}</Text>
              <Text style={styles.mSub}>Top: {m.top}</Text>
            </View>
            <Text style={styles.mAmount}>${m.value}</Text>
          </View>
        ))}

        <Text style={styles.section}>Recent family expenses</Text>
        {recent.map((r) => (
          <ExpenseRow key={r.id} item={r} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F6F8FA" },
  container: { padding: 20, paddingBottom: 40, gap: 16 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 26, fontWeight: "800", color: "#0F172A" },
  sub: { fontSize: 13, color: "#64748B", marginTop: 2 },
  invite: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#E0E7FF",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  inviteText: { color: "#4F46E5", fontWeight: "800" },
  hero: { backgroundColor: "#4F46E5", borderRadius: 24, padding: 20 },
  heroLabel: { color: "#C7D2FE", fontSize: 13 },
  heroValue: { color: "#fff", fontSize: 34, fontWeight: "800", marginTop: 4 },
  heroSub: { color: "#E0E7FF", fontSize: 12 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between" },
  topBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FEF3C7",
    padding: 14,
    borderRadius: 16,
  },
  topText: { flex: 1, color: "#92400E", fontSize: 13 },
  card: { backgroundColor: "#fff", borderRadius: 20, padding: 16, gap: 16 },
  cardTitle: { fontSize: 16, fontWeight: "800", color: "#0F172A" },
  section: { fontSize: 18, fontWeight: "800", color: "#0F172A", marginTop: 4 },
  member: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#fff",
    padding: 12,
    borderRadius: 16,
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontWeight: "800", fontSize: 16 },
  mName: { fontSize: 15, fontWeight: "700", color: "#0F172A" },
  mSub: { fontSize: 12, color: "#64748B", marginTop: 2 },
  mAmount: { fontSize: 15, fontWeight: "800", color: "#0F172A" },
});
