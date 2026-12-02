import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Ionicons from "@expo/vector-icons/Ionicons";



export default function Header({
  name = "Zeeshan",
  onMenuPress = () => {},
}) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.wrap, { paddingTop: insets.top + 12 }]}>
      {/* Greeting */}
      <View style={styles.top}>
        <View style={styles.greeting}>
          <Text style={styles.hi} numberOfLines={1}>
            Hi, {name}
          </Text>
          <Text style={styles.welcome}>Welcome Back!</Text>
        </View>

        <TouchableOpacity
          activeOpacity={0.7}
          onPress={onMenuPress}
          style={styles.gridBtn}
        >
          <Ionicons
            name="notifications"
            size={24}
            color="#1B2438"
          />
        </TouchableOpacity>
      </View>


    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#F3F4EC",
    paddingHorizontal: 20,
    paddingBottom: 20,
  },

  top: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 18,
  },
  greeting: { flex: 1, marginRight: 12 },
  hi: { fontSize: 15, color: "#1B2438", fontWeight: "500" },
  welcome: {
    fontSize: 26,
    color: "#12172B",
    fontWeight: "900",
    marginTop: 2,
  },
  gridBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
