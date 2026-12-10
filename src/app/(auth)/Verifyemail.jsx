import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Animated,
  ScrollView,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import { reload, sendEmailVerification, signOut } from "firebase/auth";

import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import Toast from "react-native-toast-message";

import { auth, firestore } from "../Utils/Firebase";

// =========================================
// COLORS - SAME AS LOGIN & SIGNUP
// =========================================

const colors = {
  primary: "#FBBF24",
  primaryDark: "#D99A08",
  bg: "#080B14",
  card: "#111827",
  input: "#0D1422",
  text: "#F8FAFC",
  muted: "#94A3B8",
  border: "#293449",
  goldSoft: "#33280F",
};

// =========================================
// TIMEOUT HELPER
// =========================================

const withTimeout = (promise, label, ms = 15000) => {
  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(`${label} timed out. Check your connection.`);
      err.code = "app/timeout";
      reject(err);
    }, ms);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

// =========================================
// VERIFY EMAIL SCREEN
// =========================================

export default function VerifyEmail() {
  const router = useRouter();

  const { name, email, emailSent } = useLocalSearchParams();

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(25)).current;

  const userName = Array.isArray(name) ? name[0] : name;
  const userEmail = Array.isArray(email) ? email[0] : email;
  const emailStatus = Array.isArray(emailSent) ? emailSent[0] : emailSent;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 45,
        friction: 8,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // =========================================
  // CHECK EMAIL VERIFICATION
  // =========================================

  const checkVerification = async () => {
    if (checking || resending) return;

    try {
      setChecking(true);

      const user = auth.currentUser;

      if (!user) {
        Toast.show({
          type: "error",
          text1: "Session expired",
          text2: "Please login or signup again.",
        });

        router.replace("/Login");
        return;
      }

      await withTimeout(reload(user), "Checking verification");

      const updatedUser = auth.currentUser;

      if (!updatedUser) {
        throw new Error("Firebase user session not found.");
      }

      if (!updatedUser.emailVerified) {
        Toast.show({
          type: "info",
          text1: "Not verified yet",
          text2: "Open the link in your email first, then try again.",
          visibilityTime: 4000,
        });

        return;
      }

      const finalName = (userName || updatedUser.displayName || "").trim();

      const finalEmail = (userEmail || updatedUser.email || "").trim();

      if (!finalName || !finalEmail) {
        throw new Error("Signup information is missing. Please signup again.");
      }

      // Refresh token for email_verified claim
      await withTimeout(updatedUser.getIdToken(true), "Refreshing session");

      // Create Firestore user document
      const userRef = doc(firestore, "users", updatedUser.uid);

      await withTimeout(
        setDoc(
          userRef,
          {
            uid: updatedUser.uid,
            name: finalName,
            email: finalEmail.toLowerCase(),
            emailVerified: true,
            createdAt: serverTimestamp(),
          },
          { merge: true },
        ),
        "Saving your profile",
      );

      Toast.show({
        type: "success",
        text1: "Email verified!",
        text2: "Your Spendly account is ready.",
      });

      router.replace("/(tabs)/Home");
    } catch (error) {
      console.log("VERIFICATION ERROR:", error.code, error.message);

      let message = error.message || "Something went wrong. Please try again.";

      if (error.code === "permission-denied") {
        message =
          "Permission denied. Please wait a moment and try again, or check your Firestore rules.";
      } else if (
        error.code === "unavailable" ||
        error.code === "auth/network-request-failed"
      ) {
        message = "Network problem. Please check your internet and try again.";
      }

      Toast.show({
        type: "error",
        text1: "Couldn't complete verification",
        text2: message,
        visibilityTime: 5000,
      });
    } finally {
      setChecking(false);
    }
  };

  // =========================================
  // RESEND VERIFICATION EMAIL
  // =========================================

  const resendVerification = async () => {
    if (checking || resending) return;

    try {
      setResending(true);

      const user = auth.currentUser;

      if (!user) {
        Toast.show({
          type: "error",
          text1: "Session expired",
          text2: "Please login or signup again.",
        });

        router.replace("/Login");
        return;
      }

      await withTimeout(sendEmailVerification(user), "Sending email");

      Toast.show({
        type: "success",
        text1: "Email sent!",
        text2: "A new verification link has been sent.",
      });
    } catch (error) {
      console.log("RESEND ERROR:", error.code, error.message);

      let message = "Could not send verification email.";

      if (error.code === "auth/too-many-requests") {
        message = "Too many requests. Please wait and try again.";
      } else if (error.code === "app/timeout") {
        message = error.message;
      }

      Toast.show({
        type: "error",
        text1: "Email not sent",
        text2: message,
      });
    } finally {
      setResending(false);
    }
  };

  // =========================================
  // BACK TO LOGIN
  // =========================================

  const goToLogin = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.log("Sign out error:", error);
    } finally {
      router.replace("/Login");
    }
  };

  // =========================================
  // UI
  // =========================================

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ translateY: slideAnim }],
            },
          ]}
        >
          {/* BRANDING */}

          <View style={styles.brandContainer}>
            <View style={styles.logoBox}>
              <Text style={styles.logoSymbol}>$</Text>
            </View>

            <Text style={styles.brandName}>
              <Text style={styles.brandGold}>$</Text>
              <Text style={styles.brandWhite}>pendly</Text>
            </Text>

            <Text style={styles.tagline}>Manage money. Live better.</Text>
          </View>

          {/* MAIN CARD */}

          <View style={styles.card}>
            {/* EMAIL ICON */}

            <View style={styles.iconCircle}>
              <MaterialCommunityIcons
                name="email-check-outline"
                size={42}
                color={colors.primary}
              />
            </View>

            <Text style={styles.title}>Verify your email</Text>

            <Text style={styles.description}>
              We've sent a verification link to your email address.
            </Text>

            {/* EMAIL */}

            <View style={styles.emailBox}>
              <MaterialCommunityIcons
                name="email-outline"
                size={19}
                color={colors.primary}
              />

              <Text style={styles.email} numberOfLines={2}>
                {userEmail || "Your email address"}
              </Text>
            </View>

            {/* WARNING */}

            {emailStatus === "false" && (
              <View style={styles.warningBox}>
                <MaterialCommunityIcons
                  name="alert-circle-outline"
                  size={20}
                  color="#FBBF24"
                />

                <Text style={styles.warning}>
                  Verification email could not be sent. Please tap "Resend"
                  below.
                </Text>
              </View>
            )}

            {/* INSTRUCTIONS */}

            <View style={styles.instructionBox}>
              <MaterialCommunityIcons
                name="information-outline"
                size={20}
                color={colors.primary}
              />

              <Text style={styles.instruction}>
                Open your inbox, tap the verification link from Firebase, then
                return to Spendly and press the button below.
              </Text>
            </View>

            {/* VERIFY BUTTON */}

            <TouchableOpacity
              style={[styles.btn, (checking || resending) && styles.disabled]}
              onPress={checkVerification}
              disabled={checking || resending}
              activeOpacity={0.8}
            >
              {checking ? (
                <ActivityIndicator color="#080B14" />
              ) : (
                <>
                  <MaterialCommunityIcons
                    name="check-circle-outline"
                    size={21}
                    color="#080B14"
                  />

                  <Text style={styles.btnText}>I've Verified My Email</Text>
                </>
              )}
            </TouchableOpacity>

            {/* RESEND EMAIL */}

            <TouchableOpacity
              style={styles.resendBtn}
              onPress={resendVerification}
              disabled={checking || resending}
              activeOpacity={0.7}
            >
              {resending ? (
                <ActivityIndicator color={colors.primary} />
              ) : (
                <Text style={styles.resendText}>
                  Didn't receive the email?{" "}
                  <Text style={styles.resendHighlight}>Resend</Text>
                </Text>
              )}
            </TouchableOpacity>

            {/* DIVIDER */}

            <View style={styles.divider} />

            {/* BACK TO LOGIN */}

            <TouchableOpacity
              style={styles.loginBtn}
              onPress={goToLogin}
              disabled={checking || resending}
              activeOpacity={0.7}
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={18}
                color={colors.muted}
              />

              <Text style={styles.loginText}>Back to Login</Text>
            </TouchableOpacity>
          </View>

          {/* SECURITY TEXT */}

          <View style={styles.securityRow}>
            <MaterialCommunityIcons
              name="shield-check-outline"
              size={16}
              color={colors.muted}
            />

            <Text style={styles.securityText}>
              Your account security matters to us.
            </Text>
          </View>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

// =========================================
// STYLES
// =========================================

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },

  container: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 35,
  },

  // BRANDING

  brandContainer: {
    alignItems: "center",
    marginBottom: 30,
  },

  logoBox: {
    width: 58,
    height: 58,
    borderRadius: 18,
    backgroundColor: colors.goldSoft,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#6B5015",
  },

  logoSymbol: {
    color: colors.primary,
    fontSize: 38,
    fontWeight: "900",
  },

  brandName: {
    fontSize: 32,
    fontWeight: "900",
    letterSpacing: -1,
  },

  brandGold: {
    color: colors.primary,
  },

  brandWhite: {
    color: colors.text,
  },

  tagline: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 5,
    letterSpacing: 0.5,
  },

  // CARD

  card: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: colors.border,
  },

  iconCircle: {
    width: 82,
    height: 82,
    borderRadius: 26,
    backgroundColor: colors.goldSoft,
    borderWidth: 1,
    borderColor: "#6B5015",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 22,
  },

  title: {
    fontSize: 25,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },

  description: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    textAlign: "center",
    marginTop: 12,
  },

  // EMAIL BOX

  emailBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.input,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 13,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginTop: 22,
    gap: 10,
  },

  email: {
    flex: 1,
    fontSize: 14,
    color: colors.primary,
    fontWeight: "700",
    textAlign: "center",
  },

  // WARNING

  warningBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: "#33280F",
    borderWidth: 1,
    borderColor: "#6B5015",
    padding: 12,
    borderRadius: 12,
    marginTop: 16,
  },

  warning: {
    flex: 1,
    color: "#FCD34D",
    fontSize: 12,
    lineHeight: 18,
  },

  // INSTRUCTIONS

  instructionBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginTop: 22,
    marginBottom: 24,
  },

  instruction: {
    flex: 1,
    fontSize: 13,
    lineHeight: 21,
    color: colors.muted,
  },

  // BUTTON

  btn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 9,
    minHeight: 54,
  },

  disabled: {
    opacity: 0.6,
  },

  btnText: {
    color: "#080B14",
    fontSize: 15,
    fontWeight: "900",
  },

  // RESEND

  resendBtn: {
    paddingVertical: 20,
    alignItems: "center",
  },

  resendText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },

  resendHighlight: {
    color: colors.primary,
    fontWeight: "800",
  },

  // DIVIDER

  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginBottom: 18,
  },

  // LOGIN

  loginBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },

  loginText: {
    color: colors.muted,
    fontSize: 14,
    fontWeight: "700",
  },

  // SECURITY

  securityRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    marginTop: 25,
  },

  securityText: {
    color: colors.muted,
    fontSize: 11,
  },
});
