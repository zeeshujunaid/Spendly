import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constant/theme";
import { transactions } from "../components/staticData";
import TransactionItem from "../components/Treanstionitem";

const types = ["All", "Income", "Expense"];
const methods = ["All", "Cash", "Card", "Bank Transfer"];

export default function TransactionsScreen() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [type, setType] = useState("All");
  const [method, setMethod] = useState("All");

  const data = transactions.filter((t) => {
    const q = query.trim().toLowerCase();
    const matchQ =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.category.toLowerCase().includes(q);
    const matchT = type === "All" || t.type === type.toLowerCase();
    const matchM = method === "All" || t.method === method;
    return matchQ && matchT && matchM;
  });

  const Chip = ({ label, active, onPress }) => (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && styles.chipTextActive]}>
        {label}
      </Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.top}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>Transactions</Text>
          <TouchableOpacity
            style={styles.add}
            onPress={() => router.push("/add-transaction")}
          >
            <MaterialCommunityIcons name="plus" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.search}>
          <MaterialCommunityIcons
            name="magnify"
            size={22}
            color={colors.muted}
          />
          <TextInput
            style={styles.input}
            placeholder="Search by title or category"
            placeholderTextColor={colors.muted}
            value={query}
            onChangeText={setQuery}
          />
        </View>
        <View style={styles.chips}>
          {types.map((t) => (
            <Chip
              key={t}
              label={t}
              active={type === t}
              onPress={() => setType(t)}
            />
          ))}
        </View>
        <View style={styles.chips}>
          {methods.map((m) => (
            <Chip
              key={m}
              label={m}
              active={method === m}
              onPress={() => setMethod(m)}
            />
          ))}
        </View>
      </View>

      <FlatList
        data={data}
        keyExtractor={(i) => i.id}
        renderItem={({ item }) => <TransactionItem item={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons
              name="text-search"
              size={48}
              color={colors.muted}
            />
            <Text style={styles.emptyText}>Koi transaction nahi mili</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  top: { paddingHorizontal: 20, paddingTop: 12, gap: 12 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 26, fontWeight: "800", color: colors.text },
  add: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  search: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingHorizontal: 12,
    gap: 8,
  },
  input: { flex: 1, paddingVertical: 12, fontSize: 15, color: colors.text },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, color: colors.muted, fontWeight: "600" },
  chipTextActive: { color: "#fff" },
  list: { padding: 20, paddingBottom: 40 },
  empty: { alignItems: "center", marginTop: 60, gap: 8 },
  emptyText: { color: colors.muted },
});
