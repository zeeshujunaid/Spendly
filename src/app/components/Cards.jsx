import React, { useEffect, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Modal,
  Alert,
  ActivityIndicator,
  TextInput,
} from "react-native";

import Svg, { Path } from "react-native-svg";

import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useAuth, CARD_TYPES } from "../context/Authcontext";

const MAX_CARDS = 3;

const STEP = 46;
const FRONT_H = 170;
const R = 24;
const NOTCH_DEPTH = 30;

const money = (n) =>
  "Rs. " + String(n ?? 0).replace(/\B(?=(\d{3})+(?!\d))/g, ",");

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
  const { cards, addCard, createFamily, joinFamily, loading, userData } =
    useAuth();

  const [width, setWidth] = useState(0);

  const [modalVisible, setModalVisible] = useState(false);
  const [adding, setAdding] = useState(false);

  const [activeCardId, setActiveCardId] = useState(null);

  // Family modal states
  const [familyModalVisible, setFamilyModalVisible] = useState(false);
  const [familyMode, setFamilyMode] = useState("menu");

  const [familyName, setFamilyName] = useState("");
  const [inviteCode, setInviteCode] = useState("");

  const [familyBusy, setFamilyBusy] = useState(false);
  const [createdInviteCode, setCreatedInviteCode] = useState("");

  const canAddCard = cards.length < MAX_CARDS;

  // =====================================
  // KEEP ACTIVE CARD VALID
  // =====================================

  useEffect(() => {
    if (cards.length === 0) {
      setActiveCardId(null);
      return;
    }

    const activeExists = cards.some((card) => card.type === activeCardId);

    if (!activeExists) {
      setActiveCardId(cards[cards.length - 1].type);
    }
  }, [cards, activeCardId]);

  // =====================================
  // CARD ORDER
  // =====================================

  const orderedCards = React.useMemo(() => {
    if (!activeCardId) return cards;

    const active = cards.find((card) => card.type === activeCardId);

    if (!active) return cards;

    return [...cards.filter((card) => card.type !== activeCardId), active];
  }, [cards, activeCardId]);

  const canShowAdd = canAddCard;

  const baseTop = canShowAdd ? STEP : 0;

  const stackHeight =
    orderedCards.length === 0
      ? STEP + FRONT_H
      : baseTop + (orderedCards.length - 1) * STEP + FRONT_H;

  // =====================================
  // AVAILABLE CARD TYPES
  // =====================================

  const availableTypes = Object.entries(CARD_TYPES).filter(
    ([key]) => !cards.some((card) => card.type === key),
  );

  // =====================================
  // ADD PERSONAL / SAVINGS CARD
  // =====================================

  const handleAddCard = async (type) => {
    if (adding) return;

    try {
      setAdding(true);

      const result = await addCard(type);

      if (result?.success) {
        setActiveCardId(type);
        setModalVisible(false);
      } else {
        Alert.alert("Spendly", result?.message || "Unable to add card.");
      }
    } catch (error) {
      console.log("Add card error:", error);

      Alert.alert("Error", error.message || "Something went wrong.");
    } finally {
      setAdding(false);
    }
  };

  // =====================================
  // OPEN FAMILY MODAL
  // =====================================

  const openFamilyModal = () => {
    if (userData?.familyId) {
      Alert.alert("Spendly", "You already belong to a family.");
      return;
    }

    setFamilyMode("menu");
    setFamilyModalVisible(true);
    setModalVisible(false);
  };

  // =====================================
  // CREATE FAMILY
  // =====================================

  const handleFamilyCreate = async () => {
    if (familyBusy) return;

    if (!familyName.trim()) {
      Alert.alert("Spendly", "Please enter your family name.");
      return;
    }

    try {
      setFamilyBusy(true);

      const result = await createFamily(familyName);

      if (result?.success) {
        setCreatedInviteCode(result.inviteCode);
        setFamilyName("");
        setFamilyMode("success");
        setActiveCardId("family");
      } else {
        Alert.alert("Spendly", result?.message || "Unable to create family.");
      }
    } catch (error) {
      console.log("Create family error:", error);

      Alert.alert("Family Error", error.message || "Something went wrong.");
    } finally {
      setFamilyBusy(false);
    }
  };

  // =====================================
  // JOIN FAMILY
  // =====================================

  const handleFamilyJoin = async () => {
    if (familyBusy) return;

    if (!inviteCode.trim()) {
      Alert.alert("Spendly", "Please enter an invite code.");
      return;
    }

    try {
      setFamilyBusy(true);

      const result = await joinFamily(inviteCode);

      if (result?.success) {
        setInviteCode("");
        setFamilyModalVisible(false);
        setFamilyMode("menu");
        setActiveCardId("family");

        Alert.alert(
          "Welcome!",
          `You successfully joined ${result.familyName}.`,
        );
      } else {
        Alert.alert("Spendly", result?.message || "Unable to join family.");
      }
    } catch (error) {
      console.log("Join family error:", error);

      Alert.alert("Unable to Join", error.message || "Invalid invite code.");
    } finally {
      setFamilyBusy(false);
    }
  };

  // =====================================
  // CLOSE FAMILY MODAL
  // =====================================

  const closeFamilyModal = () => {
    if (familyBusy) return;

    setFamilyModalVisible(false);
    setFamilyMode("menu");
    setFamilyName("");
    setInviteCode("");
    setCreatedInviteCode("");
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color="#FBBF24" />
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      {/* =====================================
          CARD STACK
      ===================================== */}

      <View
        style={{ height: stackHeight }}
        onLayout={(e) => setWidth(e.nativeEvent.layout.width)}
      >
        {/* ADD CARD LAYER */}

        {canShowAdd && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => setModalVisible(true)}
            style={[
              styles.layer,
              styles.addLayer,
              {
                top: 0,
                height: STEP + FRONT_H,
                zIndex: 0,
              },
            ]}
          >
            <View style={styles.peekRow}>
              <Text style={styles.addText}>Add new card</Text>

              <View style={styles.addPill}>
                <MaterialCommunityIcons name="plus" size={17} color="#080B14" />
              </View>
            </View>
          </TouchableOpacity>
        )}

        {/* EXISTING CARDS */}

        {orderedCards.map((card, index) => {
          const cardStyle = CARD_TYPES[card.type];

          if (!cardStyle) return null;

          const isActive = index === orderedCards.length - 1;

          const cardTop = baseTop + index * STEP;

          return (
            <TouchableOpacity
              key={card.type}
              activeOpacity={isActive ? 1 : 0.92}
              disabled={isActive}
              onPress={() => setActiveCardId(card.type)}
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
                <View style={styles.frontContent}>
                  {/* HEADER */}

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

                  {/* AMOUNT */}

                  <Text
                    style={[styles.amount, { color: cardStyle.text }]}
                    numberOfLines={1}
                    adjustsFontSizeToFit
                  >
                    {money(card.amount)}
                  </Text>

                  {/* BOTTOM */}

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
                            (card.change ?? 0) > 0
                              ? "trending-up"
                              : "trending-down"
                          }
                          size={15}
                          color={(card.change ?? 0) > 0 ? "#C0392B" : "#14794E"}
                        />

                        <Text style={[styles.value, { color: cardStyle.text }]}>
                          {Math.abs(card.change ?? 0)}%
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              ) : (
                /* BACK CARD */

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
                    style={[
                      styles.pill,
                      {
                        backgroundColor: cardStyle.pill,
                      },
                    ]}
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

      {/* =====================================
          ADD CARD MODAL
      ===================================== */}

      <Modal
        visible={modalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.modalTitle}>Add New Card</Text>

                <Text style={styles.modalSubtitle}>
                  Choose a card to add to your Spendly account.
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => setModalVisible(false)}
                style={styles.closeBtn}
              >
                <MaterialCommunityIcons
                  name="close"
                  size={20}
                  color="#F8FAFC"
                />
              </TouchableOpacity>
            </View>

            {/* CARD OPTIONS */}

            {availableTypes.map(([key, item]) => (
              <TouchableOpacity
                key={key}
                activeOpacity={0.8}
                disabled={adding}
                style={styles.option}
                onPress={() => {
                  if (key === "family") {
                    openFamilyModal();
                  } else {
                    handleAddCard(key);
                  }
                }}
              >
                <View
                  style={[styles.optionIcon, { backgroundColor: item.color }]}
                >
                  <MaterialCommunityIcons
                    name={item.icon}
                    size={23}
                    color={item.text}
                  />
                </View>

                <View style={{ flex: 1 }}>
                  <Text style={styles.optionTitle}>{item.title}</Text>

                  <Text style={styles.optionSubtitle}>
                    {key === "personal"
                      ? "Track your personal expenses"
                      : key === "family"
                        ? "Create or join a family"
                        : "Track your saving goals"}
                  </Text>
                </View>

                {adding ? (
                  <ActivityIndicator color="#FBBF24" />
                ) : (
                  <MaterialCommunityIcons
                    name="plus-circle-outline"
                    size={23}
                    color="#FBBF24"
                  />
                )}
              </TouchableOpacity>
            ))}

            {availableTypes.length === 0 && (
              <Text style={styles.emptyText}>
                You have added all 3 available cards.
              </Text>
            )}

            <TouchableOpacity
              style={styles.cancelBtn}
              onPress={() => setModalVisible(false)}
              disabled={adding}
            >
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* =====================================
          FAMILY MODAL
      ===================================== */}

      <Modal
        visible={familyModalVisible}
        transparent
        animationType="fade"
        onRequestClose={closeFamilyModal}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            {/* MENU */}

            {familyMode === "menu" && (
              <>
                <View style={styles.modalHeader}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.modalTitle}>Family Expense</Text>

                    <Text style={styles.modalSubtitle}>
                      Create a new family or join an existing family.
                    </Text>
                  </View>

                  <TouchableOpacity
                    style={styles.closeBtn}
                    onPress={closeFamilyModal}
                  >
                    <MaterialCommunityIcons
                      name="close"
                      size={20}
                      color="#F8FAFC"
                    />
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.option}
                  onPress={() => setFamilyMode("create")}
                >
                  <MaterialCommunityIcons
                    name="account-group"
                    size={25}
                    color="#FBBF24"
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>Create Family</Text>

                    <Text style={styles.optionSubtitle}>
                      Create a shared family expense card.
                    </Text>
                  </View>

                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color="#FBBF24"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.option}
                  onPress={() => setFamilyMode("join")}
                >
                  <MaterialCommunityIcons
                    name="account-multiple-plus"
                    size={25}
                    color="#FBBF24"
                  />

                  <View style={{ flex: 1 }}>
                    <Text style={styles.optionTitle}>Join Family</Text>

                    <Text style={styles.optionSubtitle}>
                      Enter an invite code to join.
                    </Text>
                  </View>

                  <MaterialCommunityIcons
                    name="chevron-right"
                    size={22}
                    color="#FBBF24"
                  />
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={closeFamilyModal}
                >
                  <Text style={styles.cancelText}>Cancel</Text>
                </TouchableOpacity>
              </>
            )}

            {/* CREATE FAMILY */}

            {familyMode === "create" && (
              <>
                <Text style={styles.modalTitle}>Create Your Family</Text>

                <Text style={styles.modalSubtitle}>
                  Enter a family name. We will generate a unique invite code.
                </Text>

                <TextInput
                  placeholder="Family name"
                  placeholderTextColor="#64748B"
                  value={familyName}
                  onChangeText={setFamilyName}
                  style={styles.familyInput}
                  maxLength={40}
                />

                <TouchableOpacity
                  style={styles.familyButton}
                  onPress={handleFamilyCreate}
                  disabled={familyBusy}
                >
                  {familyBusy ? (
                    <ActivityIndicator color="#080B14" />
                  ) : (
                    <Text style={styles.familyButtonText}>Create Family</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setFamilyMode("menu")}
                  disabled={familyBusy}
                >
                  <Text style={styles.cancelText}>Back</Text>
                </TouchableOpacity>
              </>
            )}

            {/* JOIN FAMILY */}

            {familyMode === "join" && (
              <>
                <Text style={styles.modalTitle}>Join a Family</Text>

                <Text style={styles.modalSubtitle}>
                  Enter the 16-character invite code shared by your family host.
                </Text>

                <TextInput
                  placeholder="Enter invite code"
                  placeholderTextColor="#64748B"
                  value={inviteCode}
                  onChangeText={(value) =>
                    setInviteCode(value.toUpperCase().replace(/[\s-]/g, ""))
                  }
                  style={styles.familyInput}
                  autoCapitalize="characters"
                  maxLength={16}
                />

                <TouchableOpacity
                  style={styles.familyButton}
                  onPress={handleFamilyJoin}
                  disabled={familyBusy}
                >
                  {familyBusy ? (
                    <ActivityIndicator color="#080B14" />
                  ) : (
                    <Text style={styles.familyButtonText}>Join Family</Text>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.cancelBtn}
                  onPress={() => setFamilyMode("menu")}
                  disabled={familyBusy}
                >
                  <Text style={styles.cancelText}>Back</Text>
                </TouchableOpacity>
              </>
            )}

            {/* FAMILY CREATED SUCCESS */}

            {familyMode === "success" && (
              <>
                <MaterialCommunityIcons
                  name="check-circle"
                  size={48}
                  color="#A8E02F"
                  style={{
                    alignSelf: "center",
                    marginBottom: 12,
                  }}
                />

                <Text style={[styles.modalTitle, { textAlign: "center" }]}>
                  Family Created!
                </Text>

                <Text style={[styles.modalSubtitle, { textAlign: "center" }]}>
                  Share this invite code with your family members.
                </Text>

                <View style={styles.inviteCodeBox}>
                  <Text style={styles.inviteCodeText}>{createdInviteCode}</Text>
                </View>

                <TouchableOpacity
                  style={styles.copyButton}
                  onPress={() => {
                    Alert.alert("Invite Code", createdInviteCode);
                  }}
                >
                  <MaterialCommunityIcons
                    name="content-copy"
                    size={18}
                    color="#FBBF24"
                  />

                  <Text style={styles.copyButtonText}>Show Invite Code</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.familyButton}
                  onPress={closeFamilyModal}
                >
                  <Text style={styles.familyButtonText}>Done</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: 20,
    paddingBottom: 8,
  },

  loading: {
    height: 220,
    backgroundColor: "#080B14",
    alignItems: "center",
    justifyContent: "center",
  },

  layer: {
    position: "absolute",
    left: 0,
    right: 0,
    paddingHorizontal: 18,
  },

  addLayer: {
    backgroundColor: "#182235",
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
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
  },

  addPill: {
    width: 46,
    height: 24,
    borderRadius: 12,
    backgroundColor: "#FBBF24",
    alignItems: "center",
    justifyContent: "center",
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

  // MODALS

  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.75)",
    justifyContent: "center",
    paddingHorizontal: 22,
  },

  modal: {
    backgroundColor: "#111827",
    borderRadius: 24,
    padding: 22,
    borderWidth: 1,
    borderColor: "#293449",
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 24,
    gap: 12,
  },

  modalTitle: {
    fontSize: 21,
    fontWeight: "900",
    color: "#F8FAFC",
  },

  modalSubtitle: {
    fontSize: 13,
    color: "#94A3B8",
    marginTop: 5,
    lineHeight: 19,
  },

  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: "#293449",
    alignItems: "center",
    justifyContent: "center",
  },

  option: {
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
    padding: 13,
    borderRadius: 16,
    backgroundColor: "#0D1422",
    borderWidth: 1,
    borderColor: "#293449",
    marginBottom: 11,
  },

  optionIcon: {
    width: 45,
    height: 45,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },

  optionTitle: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "800",
  },

  optionSubtitle: {
    color: "#94A3B8",
    fontSize: 11,
    marginTop: 4,
  },

  emptyText: {
    color: "#94A3B8",
    textAlign: "center",
    paddingVertical: 15,
  },

  cancelBtn: {
    height: 48,
    borderRadius: 14,
    backgroundColor: "#293449",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },

  cancelText: {
    color: "#F8FAFC",
    fontSize: 14,
    fontWeight: "700",
  },

  // FAMILY INPUT

  familyInput: {
    height: 52,
    backgroundColor: "#0D1422",
    borderWidth: 1,
    borderColor: "#293449",
    borderRadius: 14,
    paddingHorizontal: 15,
    color: "#F8FAFC",
    fontSize: 14,
    marginTop: 20,
    marginBottom: 15,
  },

  familyButton: {
    height: 50,
    backgroundColor: "#FBBF24",
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
  },

  familyButtonText: {
    color: "#080B14",
    fontSize: 14,
    fontWeight: "900",
  },

  inviteCodeBox: {
    backgroundColor: "#0D1422",
    borderWidth: 1,
    borderColor: "#FBBF24",
    borderRadius: 14,
    padding: 18,
    marginTop: 20,
    alignItems: "center",
  },

  inviteCodeText: {
    color: "#FBBF24",
    fontSize: 21,
    fontWeight: "900",
    letterSpacing: 2,
  },

  copyButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
    marginTop: 5,
  },

  copyButtonText: {
    color: "#FBBF24",
    fontWeight: "700",
    fontSize: 13,
  },
});
