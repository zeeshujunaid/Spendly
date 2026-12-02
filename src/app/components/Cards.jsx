import React, { useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import Svg, { Path } from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const money = (n) =>
  "Rs. " + String(n ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const STEP = 46; // how much of each back card peeks out
const FRONT_H = 170;
const R = 24; // corner radius
const NOTCH_DEPTH = 30; // how deep the side cut goes

// Card outline with a smooth "side cut" at the top-right
const notchPath = (W, H) => {
  const nx = W * 0.58; // where the cut starts
  const d = NOTCH_DEPTH;
  return [
    `M ${R} 0`,
    `L ${nx} 0`,
    `C ${nx + 30} 0 ${nx + 18} ${d} ${nx + 50} ${d}`,
    `L ${W - R} ${d}`,
    `Q ${W} ${d} ${W} ${d + R}`,
    `L ${W} ${H - R}`,
    `Q ${W} ${H} ${W - R} ${H}`,
    `L ${R} ${H}`,
    `Q 0 ${H} 0 ${H - R}`,
    `L 0 ${R}`,
    `Q 0 0 ${R} 0`,
    "Z",
  ].join(" ");
};

function NotchedCard({ width, height, color }) {
  if (!width) return null;
  return (
    <Svg
      width={width}
      height={height}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      <Path d={notchPath(width, height)} fill={color} />
    </Svg>
  );
}

export default function Cards({
  name = "Zeeshan",
  personal = { amount: 1240, change: 8 },
  family = { amount: 3980, change: -3 },
  onAddCard = () => {},
  onMenuPress = () => {},
}) {
  const [activeCard, setActiveCard] = useState("personal");
  const [width, setWidth] = useState(0);

  const cards = {
    personal: {
      id: "personal",
      title: "Personal Expense",
      short: "Personal",
      amount: personal.amount,
      change: personal.change,
      icon: "account-outline",
      color: "#A8E02F",
      pill: "#C6F25E",
      text: "#12261C",
      muted: "#4A6B24",
    },
    family: {
      id: "family",
      title: "Family Expense",
      short: "Family",
      amount: family.amount,
      change: family.change,
      icon: "account-group-outline",
      color: "#FFD60A",
      pill: "#FFE55C",
      text: "#2B2400",
      muted: "#7A6A00",
    },
  };

  const front = cards[activeCard];
  const back = cards[activeCard === "personal" ? "family" : "personal"];
  const increased = front.change > 0;

  const stackHeight = STEP * 2 + FRONT_H;

  return (
    <View style={styles.wrap}>
      {/* Card stack */}
      <View
        style={{ height: stackHeight }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {/* 1) Navy: Add new card (plain rounded shape) */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={onAddCard}
          style={[styles.layer, styles.navy, { height: STEP + FRONT_H }]}
        >
          <View style={styles.peekRow}>
            <Text style={styles.addText}>Add new card</Text>
            <View style={[styles.pill, { backgroundColor: "#FFFFFF" }]}>
              <MaterialCommunityIcons name="plus" size={14} color="#1B2438" />
            </View>
          </View>
        </TouchableOpacity>

        {/* 2) Back card (notched) */}
        <TouchableOpacity
          activeOpacity={0.92}
          onPress={() => setActiveCard(back.id)}
          style={[
            styles.layer,
            { top: STEP, height: STEP + FRONT_H - 6, zIndex: 2 },
          ]}
        >
          <NotchedCard
            width={width}
            height={STEP + FRONT_H - 6}
            color={back.color}
          />
          <View style={[styles.peekRow, { paddingTop: 14 }]}>
            <View style={styles.row}>
              <MaterialCommunityIcons
                name={back.icon}
                size={18}
                color={back.text}
              />
              <Text style={[styles.peekTitle, { color: back.text }]}>
                {back.title}
              </Text>
            </View>
            <View style={[styles.pill, { backgroundColor: back.pill }]}>
              <MaterialCommunityIcons
                name="dots-horizontal"
                size={16}
                color={back.text}
              />
            </View>
          </View>
        </TouchableOpacity>

        {/* 3) Front card (notched) */}
        <View
          style={[styles.layer, { top: STEP * 2, height: FRONT_H, zIndex: 3 }]}
        >
          <NotchedCard width={width} height={FRONT_H} color={front.color} />

          <View style={styles.frontContent}>
            <View style={styles.frontTop}>
              <View style={styles.row}>
                <MaterialCommunityIcons
                  name={front.icon}
                  size={22}
                  color={front.text}
                />
                <Text style={[styles.brand, { color: front.text }]}>
                  SPENDLY
                </Text>
              </View>
            </View>

            <Text
              style={[styles.amount, { color: front.text }]}
              numberOfLines={1}
              adjustsFontSizeToFit
            >
              {money(front.amount)}
            </Text>

            <View style={styles.frontBottom}>
              <View>
                <Text style={[styles.label, { color: front.muted }]}>
                  {front.title}
                </Text>
                <Text style={[styles.value, { color: front.text }]}>
                  {front.short} wallet
                </Text>
              </View>

              <View style={styles.right}>
                <Text style={[styles.label, { color: front.muted }]}>
                  Monthly change
                </Text>
                <View style={styles.row}>
                  <MaterialCommunityIcons
                    name={increased ? "trending-up" : "trending-down"}
                    size={15}
                    color={increased ? "#C0392B" : "#14794E"}
                  />
                  <Text style={[styles.value, { color: front.text }]}>
                    {Math.abs(front.change)}%
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#F3F4EC",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },
  gridBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },

  layer: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 18,
  },

  navy: {
    top: 0,
    backgroundColor: "#1B2438",
    borderRadius: 24,
    paddingTop: 14,
    zIndex: 1,
  },

  row: { flexDirection: "row", alignItems: "center", gap: 8 },

  peekRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  peekTitle: { fontSize: 14, fontWeight: "800" },
  addText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },

  pill: {
    width: 46,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },

  frontContent: {
    flex: 1,
    paddingTop: 14,
    paddingBottom: 16,
    justifyContent: "space-between",
  },
  frontTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  brand: { fontSize: 18, fontWeight: "900", letterSpacing: 1.5 },

  amount: { fontSize: 30, fontWeight: "900", letterSpacing: 0.5 },

  frontBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  right: { alignItems: "flex-end" },
  label: { fontSize: 11, fontWeight: "600", marginBottom: 3 },
  value: { fontSize: 14, fontWeight: "800" },
});
