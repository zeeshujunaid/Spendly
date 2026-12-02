import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Switch,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import Segmented from "./Segmented";

const options = [
  { key: "personal", label: "Personal", icon: "account", color: "#10B981" },
  { key: "family", label: "Family", icon: "account-group", color: "#6366F1" },
];
const categories = [
  { name: "Grocery", icon: "cart", color: "#10B981" },
  { name: "Food", icon: "food", color: "#F97316" },
  { name: "Transport", icon: "car", color: "#3B82F6" },
  { name: "Bills", icon: "receipt", color: "#8B5CF6" },
  { name: "Shopping", icon: "shopping", color: "#EC4899" },
  { name: "Health", icon: "heart-pulse", color: "#EF4444" },
  { name: "Education", icon: "school", color: "#14B8A6" },
  { name: "Fun", icon: "gamepad-variant", color: "#F59E0B" },
];
const methods = [
  { name: "Cash", icon: "cash" },
  { name: "Card", icon: "credit-card" },
  { name: "Bank", icon: "bank" },
];
const members = ["You", "Dad", "Mom", "Brother"];

export default function AddExpense() {
  const router = useRouter();
  const [scope, setScope] = useState("personal");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Grocery");
  const [desc, setDesc] = useState("");
  const [date, setDate] = useState("02 Dec 2026");
  const [method, setMethod] = useState("Cash");
  const [paidBy, setPaidBy] = useState("You");
  const [recurring, setRecurring] = useState(false);
  const [error, setError] = useState("");

  const accent = scope === "family" ? "#6366F1" : "#10B981";

  const save = () => {
    if (!amount.trim()) {
      setError("Pehle amount enter karo");
      return;
    }
    router.back();
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top", "bottom"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.close}>
          <MaterialCommunityIcons name="close" size={22} color="#0F172A" />
        </TouchableOpacity>
        <Text style={styles.title}>Add Expense</Text>
        <View style={{ width: 40 }} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Segmented options={options} value={scope} onChange={setScope} />

          {scope === "family" ? (
            <View style={styles.familyBox}>
              <MaterialCommunityIcons
                name="account-group"
                size={20}
                color="#4F46E5"
              />
              <Text style={styles.familyText}>
                Adding to:{" "}
                <Text style={{ fontWeight: "800" }}>Junaid Family</Text> (sab
                members ko dikhega)
              </Text>
            </View>
          ) : (
            <View style={[styles.familyBox, { backgroundColor: "#D1FAE5" }]}>
              <MaterialCommunityIcons
                name="lock-outline"
                size={20}
                color="#047857"
              />
              <Text style={[styles.familyText, { color: "#047857" }]}>
                Ye expense private rahega, sirf aap dekh sakte ho.
              </Text>
            </View>
          )}

          <View style={styles.amountBox}>
            <Text style={styles.dollar}>$</Text>
            <TextInput
              style={styles.amount}
              placeholder="0"
              placeholderTextColor="#CBD5E1"
              keyboardType="numeric"
              value={amount}
              onChangeText={(t) => {
                setAmount(t);
                setError("");
              }}
            />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Text style={styles.label}>Category</Text>
          <View style={styles.grid}>
            {categories.map((c) => {
              const active = category === c.name;
              return (
                <TouchableOpacity
                  key={c.name}
                  onPress={() => setCategory(c.name)}
                  style={[
                    styles.cat,
                    active && {
                      borderColor: c.color,
                      backgroundColor: c.color + "15",
                    },
                  ]}
                >
                  <MaterialCommunityIcons
                    name={c.icon}
                    size={24}
                    color={c.color}
                  />
                  <Text style={styles.catText}>{c.name}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={styles.field}
            placeholder="e.g. Weekly grocery"
            placeholderTextColor="#94A3B8"
            value={desc}
            onChangeText={setDesc}
          />

          <Text style={styles.label}>Date</Text>
          <View style={styles.dateField}>
            <MaterialCommunityIcons name="calendar" size={20} color="#64748B" />
            <TextInput
              style={styles.dateInput}
              value={date}
              onChangeText={setDate}
            />
          </View>

          <Text style={styles.label}>Payment method</Text>
          <View style={styles.row}>
            {methods.map((m) => {
              const active = method === m.name;
              return (
                <TouchableOpacity
                  key={m.name}
                  onPress={() => setMethod(m.name)}
                  style={[styles.pill, active && { backgroundColor: accent }]}
                >
                  <MaterialCommunityIcons
                    name={m.icon}
                    size={18}
                    color={active ? "#fff" : "#64748B"}
                  />
                  <Text style={[styles.pillText, active && { color: "#fff" }]}>
                    {m.name}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {scope === "family" ? (
            <>
              <Text style={styles.label}>Paid by</Text>
              <View style={styles.row}>
                {members.map((m) => {
                  const active = paidBy === m;
                  return (
                    <TouchableOpacity
                      key={m}
                      onPress={() => setPaidBy(m)}
                      style={[
                        styles.pill,
                        active && { backgroundColor: accent },
                      ]}
                    >
                      <Text
                        style={[styles.pillText, active && { color: "#fff" }]}
                      >
                        {m}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          ) : null}

          <TouchableOpacity style={[styles.receipt, { borderColor: accent }]}>
            <MaterialCommunityIcons
              name="camera-plus-outline"
              size={22}
              color={accent}
            />
            <Text style={[styles.receiptText, { color: accent }]}>
              Attach receipt / bill photo
            </Text>
          </TouchableOpacity>

          <View style={styles.switchRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.switchTitle}>Recurring expense</Text>
              <Text style={styles.switchSub}>
                Rent, internet, subscriptions
              </Text>
            </View>
            <Switch
              value={recurring}
              onValueChange={setRecurring}
              trackColor={{ true: accent }}
            />
          </View>

          <TouchableOpacity
            style={[styles.save, { backgroundColor: accent }]}
            onPress={save}
          >
            <Text style={styles.saveText}>
              Save to {scope === "family" ? "Family" : "Personal"}
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#F6F8FA" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  close: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "800", color: "#0F172A" },
  container: { padding: 20, paddingBottom: 40 },
  familyBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#E0E7FF",
    padding: 12,
    borderRadius: 14,
    marginTop: 14,
  },
  familyText: { flex: 1, fontSize: 12.5, color: "#4F46E5" },
  amountBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginVertical: 20,
  },
  dollar: { fontSize: 28, fontWeight: "700", color: "#64748B" },
  amount: {
    fontSize: 46,
    fontWeight: "800",
    color: "#0F172A",
    minWidth: 80,
    textAlign: "center",
  },
  error: {
    color: "#EF4444",
    textAlign: "center",
    marginTop: -10,
    marginBottom: 6,
    fontSize: 13,
  },
  label: {
    fontSize: 14,
    fontWeight: "700",
    color: "#0F172A",
    marginTop: 18,
    marginBottom: 10,
  },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  cat: {
    width: "23%",
    aspectRatio: 1,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  catText: { fontSize: 11, fontWeight: "600", color: "#0F172A" },
  field: {
    backgroundColor: "#fff",
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: "#0F172A",
  },
  dateField: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#fff",
    borderRadius: 14,
    paddingHorizontal: 14,
  },
  dateInput: { flex: 1, paddingVertical: 14, fontSize: 15, color: "#0F172A" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 11,
    borderRadius: 14,
    backgroundColor: "#fff",
  },
  pillText: { fontSize: 13, fontWeight: "700", color: "#64748B" },
  receipt: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    marginTop: 20,
    padding: 15,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: "dashed",
    backgroundColor: "#fff",
  },
  receiptText: { fontWeight: "700" },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 16,
    marginTop: 14,
  },
  switchTitle: { fontSize: 15, fontWeight: "700", color: "#0F172A" },
  switchSub: { fontSize: 12, color: "#64748B", marginTop: 2 },
  save: {
    marginTop: 24,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  saveText: { color: "#fff", fontSize: 16, fontWeight: "800" },
});
