import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  TextInput,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const MAX_CARDS = 3;

const STEP = 46;
const FRONT_H = 170;
const R = 24;
const NOTCH_DEPTH = 30;

const money = (n) =>
  "Rs. " + String(n ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

const CARD_TYPES = {
  personal: {
    title: "Personal Expense",
    icon: "account-outline",
    color: "#A8E02F",
    pill: "#C6F25E",
    text: "#12261C",
    muted: "#4A6B24",
  },
  family: {
    title: "Family Expense",
    icon: "account-group-outline",
    color: "#FFD60A",
    pill: "#FFE55C",
    text: "#2B2400",
    muted: "#7A6A00",
  },
  savings: {
    title: "Saving Goals",
    icon: "piggy-bank-outline",
    color: "#8BC5FF",
    pill: "#B8DCFF",
    text: "#102D4A",
    muted: "#416B91",
  },
};

const notchPath = (W, H) => {
  const nx = W * 0.58;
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

export default function Cards() {
  // Last card in this array is always the active/front card
  const [cards, setCards] = useState([]);
  const [width, setWidth] = useState(0);

  // Modal states
  const [modalVisible, setModalVisible] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardType, setCardType] = useState("personal");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const canAddCard = cards.length < MAX_CARDS;

  const activeCard = cards[cards.length - 1];

  const activeStyle = activeCard ? CARD_TYPES[activeCard.type] : null;

  // Add layer takes the first stack position when available
  const baseTop = canAddCard ? STEP : 0;

  const stackHeight =
    cards.length === 0
      ? STEP + FRONT_H
      : baseTop + (cards.length - 1) * STEP + FRONT_H;

  const openModal = () => {
    if (!canAddCard) return;

    setCardName("");
    setCardType("personal");
    setDropdownOpen(false);
    setModalVisible(true);
  };

  // Create a new card and automatically bring it to the front
  const createCard = () => {
    const trimmedName = cardName.trim();

    if (!trimmedName || cards.length >= MAX_CARDS) return;

    const newCard = {
      id: Date.now().toString(),
      name: trimmedName,
      type: cardType,
      amount: 0,
      change: 0,
    };

    setCards((prev) => {
      if (prev.length >= MAX_CARDS) return prev;

      return [...prev, newCard];
    });

    setModalVisible(false);
    setCardName("");
    setDropdownOpen(false);
  };

  // Move the selected card to the end of the array
  // The last card automatically becomes the front card
  const bringCardToFront = (selectedId) => {
    setCards((prev) => {
      const selectedCard = prev.find((card) => card.id === selectedId);

      if (!selectedCard) return prev;

      return [...prev.filter((card) => card.id !== selectedId), selectedCard];
    });
  };

  return (
    <View style={styles.wrap}>
      {/* Card Stack */}
      <View
        style={{ height: stackHeight }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {/* Add Card Layer */}
        {canAddCard && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={openModal}
            style={[
              styles.layer,
              styles.navy,
              {
                top: 0,
                height: STEP + FRONT_H,
                zIndex: 0,
              },
            ]}
          >
            <View style={styles.peekRow}>
              <Text style={styles.addText}>Add new card</Text>

              <View style={[styles.pill, { backgroundColor: "#FFFFFF" }]}>
                <MaterialCommunityIcons name="plus" size={16} color="#1B2438" />
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* Render All Cards */}
        {cards.map((card, index) => {
          const cardStyle = CARD_TYPES[card.type];

          const isActive = index === cards.length - 1;

          const cardTop = baseTop + index * STEP;

          return (
            <TouchableOpacity
              key={card.id}
              activeOpacity={isActive ? 1 : 0.92}
              disabled={isActive}
              onPress={() => bringCardToFront(card.id)}
              style={[
                styles.layer,
                {
                  top: cardTop,
                  height: FRONT_H,
                  zIndex: index + 1,
                },
              ]}
            >
              <NotchedCard
                width={width}
                height={FRONT_H}
                color={cardStyle.color}
              />

              {isActive ? (
                // Active Front Card
                <View style={styles.frontContent}>
                  <View style={styles.row}>
                    <MaterialCommunityIcons
                      name={cardStyle.icon}
                      size={22}
                      color={cardStyle.text}
                    />

                    <Text style={[styles.brand, { color: cardStyle.text }]}>
                      SPENDLY
                    </Text>
                  </View>

                  <Text
                    style={[styles.amount, { color: cardStyle.text }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {money(card.amount)}
                  </Text>

                  <View style={styles.frontBottom}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.label, { color: cardStyle.muted }]}>
                        {cardStyle.title}
                      </Text>

                      <Text
                        style={[styles.value, { color: cardStyle.text }]}
                        numberOfLines={1}
                      >
                        {card.name}
                      </Text>
                    </View>

                    <View style={styles.right}>
                      <Text style={[styles.label, { color: cardStyle.muted }]}>
                        Monthly change
                      </Text>

                      <View style={styles.row}>
                        <MaterialCommunityIcons
                          name={
                            card.change > 0 ? "trending-up" : "trending-down"
                          }
                          size={15}
                          color={card.change > 0 ? "#C0392B" : "#14794E"}
                        />

                        <Text style={[styles.value, { color: cardStyle.text }]}>
                          {Math.abs(card.change)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ) : (
                // Back Card: Tap to bring it to the front
                <View style={[styles.peekRow, { paddingTop: 14 }]}>
                  <View style={styles.row}>
                    <MaterialCommunityIcons
                      name={cardStyle.icon}
                      size={18}
                      color={cardStyle.text}
                    />

                    <Text
                      style={[styles.peekTitle, { color: cardStyle.text }]}
                      numberOfLines={1}
                    >
                      {card.name}
                    </Text>
                  </View>

                  <View
                    style={[styles.pill, { backgroundColor: cardStyle.pill }]}
                  >
                    <MaterialCommunityIcons
                      name="chevron-up"
                      size={17}
                      color={cardStyle.text}
                    />
                  </View>
                </View>
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Create Card Modal */}
      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>Create New Card</Text>

                <Text style={styles.modalSubtitle}>Set up your new wallet</Text>
              </View>

              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={20}
                  color="#1B2438"
                />
              </TouchableOpacity>
            </View>

            {/* Card Name */}
            <Text style={styles.inputLabel}>Card Name</Text>

            <TextInput
              value={cardName}
              onChangeText={setCardName}
              placeholder="e.g. My Personal Wallet"
              placeholderTextColor="#9CA3AF"
              style={styles.input}
              maxLength={30}
            />

            {/* Card Type */}
            <Text style={styles.inputLabel}>Select Card Type</Text>

            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.dropdown}
              onPress={() => setDropdownOpen(!dropdownOpen)}
            >
              <View style={styles.row}>
                <MaterialCommunityIcons
                  name={CARD_TYPES[cardType].icon}
                  size={20}
                  color="#1B2438"
                />

                <Text style={styles.dropdownText}>
                  {CARD_TYPES[cardType].title}
                </Text>
              </View>

              <MaterialCommunityIcons
                name={dropdownOpen ? "chevron-up" : "chevron-down"}
                size={22}
                color="#64748B"
              />
            </TouchableOpacity>

            {dropdownOpen && (
              <View style={styles.dropdownOptions}>
                {Object.entries(CARD_TYPES).map(([key, item]) => (
                  <TouchableOpacity
                    key={key}
                    style={styles.option}
                    onPress={() => {
                      setCardType(key);
                      setDropdownOpen(false);
                    }}
                  >
                    <MaterialCommunityIcons
                      name={item.icon}
                      size={20}
                      color="#1B2438"
                    />

                    <Text style={styles.optionText}>{item.title}</Text>

                    {cardType === key && (
                      <MaterialCommunityIcons
                        name="check"
                        size={19}
                        color="#16834A"
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {/* Create Button */}
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={createCard}
              disabled={!cardName.trim()}
              style={[styles.createBtn, !cardName.trim() && { opacity: 0.5 }]}
            >
              <Text style={styles.createBtnText}>Create Card</Text>

              <MaterialCommunityIcons
                name="arrow-right"
                size={19}
                color="#FFFFFF"
              />
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    backgroundColor: "#F3F4EC",
    paddingHorizontal: 20,
    paddingBottom: 8,
  },

  layer: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 18,
  },

  navy: {
    backgroundColor: "#1B2438",
    borderRadius: 24,
    paddingTop: 14,
  },

  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  peekRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  peekTitle: {
    fontSize: 14,
    fontWeight: "800",
    flexShrink: 1,
  },

  addText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },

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

  brand: {
    fontSize: 18,
    fontWeight: "900",
    letterSpacing: 1.5,
  },

  amount: {
    fontSize: 30,
    fontWeight: "900",
    letterSpacing: 0.5,
  },

  frontBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    gap: 8,
  },

  right: {
    alignItems: "flex-end",
  },

  label: {
    fontSize: 11,
    fontWeight: "600",
    marginBottom: 3,
  },

  value: {
    fontSize: 14,
    fontWeight: "800",
  },

  // Modal
  overlay: {
    flex: 1,
    backgroundColor: "rgba(10, 18, 30, 0.55)",
    justifyContent: "center",
    paddingHorizontal: 22,
  },

  modal: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 22,
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 25,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#12172B",
  },

  modalSubtitle: {
    fontSize: 13,
    color: "#7B8494",
    marginTop: 5,
  },

  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#F1F3EF",
    alignItems: "center",
    justifyContent: "center",
  },

  inputLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#1B2438",
    marginBottom: 9,
  },

  input: {
    height: 50,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E4E8E0",
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#1B2438",
    marginBottom: 20,
  },

  dropdown: {
    height: 50,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: "#E4E8E0",
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  dropdownText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1B2438",
  },

  dropdownOptions: {
    borderWidth: 1,
    borderColor: "#E4E8E0",
    borderRadius: 13,
    marginTop: 7,
    overflow: "hidden",
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F1ED",
  },

  optionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
    color: "#1B2438",
  },

  createBtn: {
    height: 52,
    backgroundColor: "#1B2438",
    borderRadius: 14,
    marginTop: 25,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 9,
  },

  createBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "800",
  },
});
