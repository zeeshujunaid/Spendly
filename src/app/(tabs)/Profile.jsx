import { useRouter } from "expo-router";
import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../constant/theme";
import { user } from "../components/staticData";

export default function ProfileScreen() {
  const router = useRouter();
  const [dark, setDark] = useState(false);
  const [push, setPush] = useState(true);
  const [budgetAlerts, setBudgetAlerts] = useState(true);

  const Row = ({ icon, label, value, onPress, color = colors.primaryDark }) => (
    <TouchableOpacity style={styles.row} onPress={onPress} disabled={!onPress}>
      <View style={[styles.rowIcon, { backgroundColor: color + "18" }]}>
        <MaterialCommunityIcons name={icon} size={20} color={color} />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      {value ? <Text style={styles.rowValue}>{value}</Text> : null}
      <MaterialCommunityIcons
        name="chevron-right"
        size={22}
        color={colors.muted}
      />
    </TouchableOpacity>
  );

  const ToggleRow = ({ icon, label, value, onChange }) => (
    <View style={styles.row}>
      <View
        style={[styles.rowIcon, { backgroundColor: colors.primaryDark + "18" }]}
      >
        <MaterialCommunityIcons
          name={icon}
          size={20}
          color={colors.primaryDark}
        />
      </View>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary }}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.container}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.title}>Profile</Text>

        <View style={styles.profile}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user.name[0]}</Text>
            <View style={styles.camera}>
              <MaterialCommunityIcons name="camera" size={14} color="#fff" />
            </View>
          </View>
          <Text style={styles.name}>{user.name}</Text>
          <Text style={styles.email}>{user.email}</Text>
        </View>

        <Text style={styles.group}>General</Text>
        <View style={styles.box}>
          <Row
            icon="flag-checkered"
            label="Savings Goals"
            onPress={() => router.push("/savings-goals")}
          />
          <Row
            icon="bell-outline"
            label="Notifications"
            onPress={() => router.push("/notifications")}
          />
          <Row
            icon="currency-usd"
            label="Currency"
            value={user.currency}
            onPress={() => {}}
          />
        </View>

        <Text style={styles.group}>Preferences</Text>
        <View style={styles.box}>
          <ToggleRow
            icon="weather-night"
            label="Dark mode"
            value={dark}
            onChange={setDark}
          />
          <ToggleRow
            icon="bell-ring-outline"
            label="Push notifications"
            value={push}
            onChange={setPush}
          />
          <ToggleRow
            icon="alert-outline"
            label="Budget alerts"
            value={budgetAlerts}
            onChange={setBudgetAlerts}
          />
        </View>

        <Text style={styles.group}>Data</Text>
        <View style={styles.box}>
          <Row
            icon="file-pdf-box"
            label="Export as PDF"
            color={colors.danger}
            onPress={() => {}}
          />
          <Row
            icon="file-delimited"
            label="Export as CSV"
            color={colors.info}
            onPress={() => {}}
          />
        </View>

        <Text style={styles.group}>Account</Text>
        <View style={styles.box}>
          <Row
            icon="account-cog-outline"
            label="Account settings"
            onPress={() => {}}
          />
          <Row
            icon="account-group-outline"
            label="Family (coming soon)"
            color={colors.muted}
          />
          <Row
            icon="logout"
            label="Log out"
            color={colors.danger}
            onPress={() => router.replace("/")}
          />
        </View>

        <Text style={styles.version}>
          Spendly v1.0 • Track smarter. Spend better.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { padding: 20, paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: "800", color: colors.text },
  profile: { alignItems: "center", marginVertical: 20 },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: { color: "#fff", fontSize: 40, fontWeight: "800" },
  camera: {
    position: "absolute",
    bottom: 2,
    right: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.text,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.bg,
  },
  name: { fontSize: 20, fontWeight: "800", color: colors.text, marginTop: 12 },
  email: { fontSize: 13, color: colors.muted, marginTop: 2 },
  group: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.muted,
    marginTop: 18,
    marginBottom: 8,
    textTransform: "uppercase",
  },
  box: {
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingHorizontal: 14,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    gap: 12,
  },
  rowIcon: {
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  rowLabel: { flex: 1, fontSize: 15, fontWeight: "600", color: colors.text },
  rowValue: { fontSize: 13, color: colors.muted },
  version: {
    textAlign: "center",
    color: colors.muted,
    fontSize: 12,
    marginTop: 28,
  },
});
