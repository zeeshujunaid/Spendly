import React from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { colors } from "./constant/theme";

const features = [
  { icon: "wallet-outline", text: "Income aur expenses ek jagah track karo" },
  { icon: "chart-donut", text: "Budgets aur smart alerts" },
  { icon: "flag-checkered", text: "Savings goals ki progress dekho" },
];

export default function Welcome() {
  const router = useRouter();
  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.hero}>
        <View style={styles.logo}>
          <MaterialCommunityIcons name="wallet" size={46} color="#fff" />
        </View>
        <Text style={styles.brand}>Spendly</Text>
        <Text style={styles.tagline}>Track smarter. Spend better.</Text>
      </View>

      <View style={styles.features}>
        {features.map((f) => (
          <View key={f.text} style={styles.feature}>
            <View style={styles.fIcon}>
              <MaterialCommunityIcons
                name={f.icon}
                size={22}
                color={colors.primaryDark}
              />
            </View>
            <Text style={styles.fText}>{f.text}</Text>
          </View>
        ))}
      </View>

      <View style={styles.bottom}>
        <TouchableOpacity
          style={styles.primary}
          onPress={() => router.push("/Signup")}
        >
          <Text style={styles.primaryText}>Get Started</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.secondary}
          onPress={() => router.push("/Login")}
        >
          <Text style={styles.secondaryText}>I already have an account</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => router.replace("/(tabs)/Home")}>
          <Text style={styles.skip}>Skip for now</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
    padding: 24,
    justifyContent: "space-between",
  },
  hero: { alignItems: "center", marginTop: 60 },
  logo: {
    width: 96,
    height: 96,
    borderRadius: 30,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 6,
    shadowColor: colors.primaryDark,
    shadowOpacity: 0.3,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  brand: { fontSize: 38, fontWeight: "800", color: colors.text, marginTop: 20 },
  tagline: { fontSize: 15, color: colors.muted, marginTop: 6 },
  features: { gap: 14 },
  feature: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: colors.card,
    padding: 14,
    borderRadius: 18,
  },
  fIcon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.primarySoft,
    alignItems: "center",
    justifyContent: "center",
  },
  fText: { flex: 1, fontSize: 14, fontWeight: "600", color: colors.text },
  bottom: { gap: 12, alignItems: "center" },
  primary: {
    width: "100%",
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
  },
  primaryText: { color: "#fff", fontSize: 16, fontWeight: "800" },
  secondary: {
    width: "100%",
    paddingVertical: 15,
    borderRadius: 16,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  secondaryText: { color: colors.primaryDark, fontSize: 15, fontWeight: "700" },
  skip: { color: colors.muted, fontSize: 13, marginTop: 4 },
});
