import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constant/theme";
import { fmt, goals as initialGoals } from "../components/staticData";
import ProgressBar from "../components/Progessbar";

export default function SavingsGoalsScreen() {
  const router = useRouter();
  const [goals, setGoals] = useState(initialGoals);
  const [selected, setSelected] = useState(null);
  const [value, setValue] = useState("");

  const contribute = () => {
    const n = parseInt(value, 10);
    if (n > 0) {
      setGoals((prev) =>
        prev.map((g) =>
          g.id === selected.id
            ? { ...g, saved: Math.min(g.saved + n, g.target) }
            : g,
        ),
      );
    }
    setValue("");
    setSelected(null);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.back}>
          <MaterialCommunityIcons
            name="arrow-left"
            size={24}
            color={colors.text}
          />
        </TouchableOpacity>
        <Text style={styles.title}>Savings Goals</Text>
        <TouchableOpacity style={styles.back}>
          <MaterialCommunityIcons
            name="plus"
            size={24}
            color={colors.primaryDark}
          />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {goals.map((g) => {
          const p = Math.round((g.saved / g.target) * 100);
          return (
            <View key={g.id} style={styles.card}>
              <View style={styles.top}>
                <View
                  style={[styles.icon, { backgroundColor: g.color + "20" }]}
                >
                  <MaterialCommunityIcons
                    name={g.icon}
                    size={26}
                    color={g.color}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.goalTitle}>{g.title}</Text>
                  <Text style={styles.date}>Target date: {g.date}</Text>
                </View>
                <Text style={[styles.pct, { color: g.color }]}>{p}%</Text>
              </View>
              <ProgressBar percent={p} color={g.color} />
              <View style={styles.amounts}>
                <Text style={styles.saved}>{fmt(g.saved)} saved</Text>
                <Text style={styles.target}>of {fmt(g.target)}</Text>
              </View>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: g.color }]}
                onPress={() => setSelected(g)}
              >
                <MaterialCommunityIcons
                  name="plus-circle-outline"
                  size={18}
                  color="#fff"
                />
                <Text style={styles.btnText}>Add Contribution</Text>
              </TouchableOpacity>
            </View>
          );
        })}
      </ScrollView>

      <Modal
        visible={!!selected}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>Add to {selected?.title}</Text>
            <TextInput
              style={styles.input}
              placeholder="Amount (Rs.)"
              placeholderTextColor={colors.muted}
              keyboardType="numeric"
              value={value}
              onChangeText={setValue}
              autoFocus
            />
            <View style={styles.modalRow}>
              <TouchableOpacity
                style={[styles.mBtn, { backgroundColor: colors.border }]}
                onPress={() => setSelected(null)}
              >
                <Text style={{ fontWeight: "700", color: colors.text }}>
                  Cancel
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.mBtn, { backgroundColor: colors.primary }]}
                onPress={contribute}
              >
                <Text style={{ fontWeight: "700", color: "#fff" }}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { fontSize: 18, fontWeight: "800", color: colors.text },
  container: { padding: 20, gap: 16 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 16,
    gap: 12,
  },
  top: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: {
    width: 50,
    height: 50,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  goalTitle: { fontSize: 16, fontWeight: "800", color: colors.text },
  date: { fontSize: 12, color: colors.muted, marginTop: 2 },
  pct: { fontSize: 18, fontWeight: "800" },
  amounts: { flexDirection: "row", justifyContent: "space-between" },
  saved: { fontWeight: "700", color: colors.text, fontSize: 13 },
  target: { color: colors.muted, fontSize: 13 },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 12,
    borderRadius: 14,
  },
  btnText: { color: "#fff", fontWeight: "700" },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    padding: 24,
  },
  modal: {
    backgroundColor: colors.card,
    borderRadius: 22,
    padding: 20,
    gap: 14,
  },
  modalTitle: { fontSize: 17, fontWeight: "800", color: colors.text },
  input: {
    backgroundColor: colors.bg,
    borderRadius: 14,
    padding: 14,
    fontSize: 16,
    color: colors.text,
  },
  modalRow: { flexDirection: "row", gap: 10 },
  mBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 14,
    alignItems: "center",
  },
});
