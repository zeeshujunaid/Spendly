import React, { useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";

import { reload, sendEmailVerification, signOut } from "firebase/auth";

import { doc, setDoc, serverTimestamp } from "firebase/firestore";

import Toast from "react-native-toast-message";

import { auth, firestore } from "../Utils/Firebase";

const colors = {
  primary: "#10B981",
  primaryDark: "#047857",
  bg: "#F6F8FA",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
};

// =========================================
// TIMEOUT HELPER (so the spinner never hangs forever)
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

export default function VerifyEmail() {
  const router = useRouter();

  const { name, email, emailSent } = useLocalSearchParams();

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);

  const userName = Array.isArray(name) ? name[0] : name;
  const userEmail = Array.isArray(email) ? email[0] : email;

  // =========================================
  // CHECK EMAIL VERIFICATION
  // =========================================

  const checkVerification = async () => {
    if (checking || resending) return;

    try {
      setChecking(true);

      console.log("STEP 1: Verify button pressed");

      const user = auth.currentUser;

      console.log("STEP 2: Current user:", user?.email);

      if (!user) {
        Toast.show({
          type: "error",
          text1: "Session expired",
          text2: "Please login or signup again.",
        });

        router.replace("/Login");
        return;
      }

      // STEP 3: Reload Firebase user

      console.log("STEP 3: Reload started");

      await withTimeout(reload(user), "Checking verification");

      console.log("STEP 4: Reload completed");

      const updatedUser = auth.currentUser;

      console.log("STEP 5: Email verified:", updatedUser?.emailVerified);

      if (!updatedUser) {
        throw new Error("Firebase user session not found.");
      }

      // STEP 6: Not verified yet -> stay on screen, do NOT delete account

      if (!updatedUser.emailVerified) {
        console.log("STEP 6: Email is NOT verified");

        Toast.show({
          type: "info",
          text1: "Not verified yet",
          text2: "Open the link in your email first, then try again.",
          visibilityTime: 4000,
        });

        return;
      }

      console.log("STEP 6: Email is verified");

      // STEP 7: Validate signup parameters (fallback to auth profile)

      const finalName = (userName || updatedUser.displayName || "").trim();
      const finalEmail = (userEmail || updatedUser.email || "").trim();

      console.log("STEP 7: Signup params:", {
        name: finalName,
        email: finalEmail,
      });

      if (!finalName || !finalEmail) {
        throw new Error("Signup information is missing. Please signup again.");
      }

      // STEP 8: Refresh token so email_verified claim reaches Firestore rules

      console.log("STEP 8: Token refresh started");

      await withTimeout(updatedUser.getIdToken(true), "Refreshing session");

      console.log("STEP 9: Token refresh completed");

      // STEP 10: Create Firestore document

      console.log("STEP 10: Firestore document creation started");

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

      console.log("STEP 11: Firestore document created successfully");

      Toast.show({
        type: "success",
        text1: "Email verified!",
        text2: "Your Spendly account is ready.",
      });

      console.log("STEP 12: Navigating to Home");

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

      // Account is NOT deleted. User can simply retry.
      Toast.show({
        type: "error",
        text1: "Couldn't complete verification",
        text2: message,
        visibilityTime: 5000,
      });
    } finally {
      console.log("VERIFY FINALLY: Loading stopped");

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

      console.log("RESEND STEP 1: Started");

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

      console.log("RESEND STEP 2: Email sent");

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
      <View style={styles.container}>
        <View style={styles.iconCircle}>
          <MaterialCommunityIcons
            name="email-check-outline"
            size={48}
            color={colors.primaryDark}
          />
        </View>

        <Text style={styles.title}>Verify your email</Text>

        <Text style={styles.description}>
          We've sent a verification link to:
        </Text>

        <Text style={styles.email}>{userEmail}</Text>

        {emailSent === "false" && (
          <Text style={styles.warning}>
            Verification email could not be sent. Please tap "Resend" below.
          </Text>
        )}

        <Text style={styles.instruction}>
          Open your inbox, tap the verification link from Firebase, then return
          to Spendly and press the button below.
        </Text>

        {/* Verify Button */}

        <TouchableOpacity
          style={[styles.btn, checking && styles.disabled]}
          onPress={checkVerification}
          disabled={checking || resending}
          activeOpacity={0.8}
        >
          {checking ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>I've Verified My Email</Text>
          )}
        </TouchableOpacity>

        {/* Resend Email */}

        <TouchableOpacity
          style={styles.resendBtn}
          onPress={resendVerification}
          disabled={checking || resending}
        >
          {resending ? (
            <ActivityIndicator color={colors.primaryDark} />
          ) : (
            <Text style={styles.resendText}>Resend verification email</Text>
          )}
        </TouchableOpacity>

        {/* Back To Login */}

        <TouchableOpacity
          style={styles.loginBtn}
          onPress={goToLogin}
          disabled={checking || resending}
        >
          <Text style={styles.loginText}>Back to Login</Text>
        </TouchableOpacity>
      </View>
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

  container: {
    flex: 1,
    justifyContent: "center",
    padding: 24,
  },

  iconCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#D1FAE5",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginBottom: 28,
  },

  title: {
    fontSize: 27,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },

  description: {
    color: colors.muted,
    fontSize: 15,
    textAlign: "center",
    marginTop: 14,
  },

  email: {
    fontSize: 16,
    color: colors.primaryDark,
    fontWeight: "800",
    textAlign: "center",
    marginTop: 8,
  },

  warning: {
    color: "#B45309",
    backgroundColor: "#FEF3C7",
    padding: 12,
    borderRadius: 10,
    marginTop: 18,
    textAlign: "center",
  },

  instruction: {
    fontSize: 14,
    lineHeight: 22,
    color: colors.muted,
    textAlign: "center",
    marginTop: 22,
    marginBottom: 28,
  },

  btn: {
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    minHeight: 54,
    justifyContent: "center",
  },

  disabled: {
    opacity: 0.7,
  },

  btnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "800",
  },

  resendBtn: {
    paddingVertical: 18,
    alignItems: "center",
  },

  resendText: {
    color: colors.primaryDark,
    fontSize: 14,
    fontWeight: "700",
  },

  loginBtn: {
    alignItems: "center",
    marginTop: 8,
  },

  loginText: {
    color: colors.muted,
    fontWeight: "600",
  },
});
