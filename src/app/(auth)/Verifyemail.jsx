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

import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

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

export default function VerifyEmail() {
  const router = useRouter();

  const { email, emailSent } = useLocalSearchParams();

  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);

  // =========================================
  // CHECK EMAIL VERIFICATION
  // =========================================

  const checkVerification = async () => {
    try {
      setChecking(true);

      const user = auth.currentUser;

      if (!user) {
        Toast.show({
          type: "error",
          text1: "Session expired",
          text2: "Please login again.",
        });

        router.replace("/Login");
        return;
      }

      // Refresh Firebase user
      await reload(user);

      const updatedUser = auth.currentUser;

      // Check email verification
      if (!updatedUser?.emailVerified) {
        Toast.show({
          type: "error",
          text1: "Email not verified",
          text2: "Please verify your email first.",
        });

        return;
      }

      // Force refresh Firebase ID token
      await updatedUser.getIdToken(true);

      // Firestore user document reference
      const userRef = doc(firestore, "users", updatedUser.uid);

      // Check whether document already exists
      const userSnapshot = await getDoc(userRef);

      if (!userSnapshot.exists()) {
        await setDoc(userRef, {
          uid: updatedUser.uid,
          name: updatedUser.displayName || "",
          email: updatedUser.email,
          createdAt: serverTimestamp(),
        });
      }

      Toast.show({
        type: "success",
        text1: "Email verified!",
        text2: "Your Spendly account is ready.",
      });

      // Navigate to Home
      router.replace("/(tabs)/Home");
    } catch (error) {
      console.log("Verification error:", error.code, error.message);

      Toast.show({
        type: "error",
        text1: error.code || "Something went wrong",
        text2: error.message || "Please try again.",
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
    try {
      setResending(true);

      const user = auth.currentUser;

      if (!user) {
        Toast.show({
          type: "error",
          text1: "Session expired",
          text2: "Please login again.",
        });

        router.replace("/Login");
        return;
      }

      await sendEmailVerification(user);

      Toast.show({
        type: "success",
        text1: "Email sent!",
        text2: "A new verification link has been sent.",
      });
    } catch (error) {
      console.log("Resend email error:", error.code, error.message);

      let message = "Could not send verification email.";

      if (error.code === "auth/too-many-requests") {
        message = "Too many requests. Please wait and try again.";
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

      router.replace("/Login");
    } catch (error) {
      console.log("Sign out error:", error);

      router.replace("/Login");
    }
  };

  // =========================================
  // UI
  // =========================================

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.container}>
        {/* Email Icon */}

        <View style={styles.iconCircle}>
          <MaterialCommunityIcons
            name="email-check-outline"
            size={48}
            color={colors.primaryDark}
          />
        </View>

        {/* Heading */}

        <Text style={styles.title}>Verify your email</Text>

        <Text style={styles.description}>
          We've sent a verification link to:
        </Text>

        <Text style={styles.email}>
          {Array.isArray(email) ? email[0] : email}
        </Text>

        {/* Email Sending Warning */}

        {emailSent === "false" && (
          <Text style={styles.warning}>
            Verification email could not be sent. Please try again.
          </Text>
        )}

        {/* Instructions */}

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
