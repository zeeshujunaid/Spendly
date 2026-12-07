import React, { useState } from "react";

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from "firebase/auth";

import { auth } from "../Utils/Firebase";

const colors = {
  primary: "#10B981",
  primaryDark: "#047857",
  bg: "#F6F8FA",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
  border: "#E2E8F0",
};

export default function Signup() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  // =========================================
  // SIGNUP
  // =========================================

  const handleSignup = async () => {
    if (loading) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirm) {
      Alert.alert("Missing fields", "Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      Alert.alert("Weak password", "Password must be at least 6 characters.");
      return;
    }

    if (password !== confirm) {
      Alert.alert("Password mismatch", "Both passwords must match.");
      return;
    }

    try {
      setLoading(true);

      // 1. Create Firebase Authentication account

      const credential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password,
      );

      const user = credential.user;

      // 2. Save user's name in Firebase Auth profile
      //    (in its own try/catch: if this fails, the account already exists,
      //     so we must still continue to email verification)

      try {
        await updateProfile(user, {
          displayName: cleanName,
        });
      } catch (profileError) {
        console.log(
          "Update profile error:",
          profileError.code,
          profileError.message,
        );
      }

      // 3. Send verification email

      let emailSent = true;

      try {
        await sendEmailVerification(user);
      } catch (emailError) {
        emailSent = false;

        console.log(
          "Verification email error:",
          emailError.code,
          emailError.message,
        );
      }

      // 4. Navigate to VerifyEmail
      //    NOTE: path must match your file name exactly (Verifyemail.js)

      router.replace({
        pathname: "/Verifyemail",
        params: {
          name: cleanName,
          email: cleanEmail,
          emailSent: emailSent ? "true" : "false",
        },
      });
    } catch (error) {
      console.log("Signup error:", error.code, error.message);

      let message = "Something went wrong. Please try again.";

      switch (error.code) {
        case "auth/email-already-in-use":
          message =
            "This email is already registered. Please login. If you never verified it, login will take you to verification.";
          break;

        case "auth/invalid-email":
          message = "Please enter a valid email address.";
          break;

        case "auth/weak-password":
          message = "Please choose a stronger password.";
          break;

        case "auth/network-request-failed":
          message = "Please check your internet connection.";
          break;

        case "auth/too-many-requests":
          message = "Too many attempts. Please try again later.";
          break;
      }

      Alert.alert("Signup failed", message);
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // UI
  // =========================================

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Back Button */}

          <TouchableOpacity
            onPress={() =>
              router.canGoBack() ? router.back() : router.replace("/Login")
            }
            style={styles.back}
            disabled={loading}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={24}
              color={colors.text}
            />
          </TouchableOpacity>

          {/* Heading */}

          <Text style={styles.title}>Create account</Text>

          <Text style={styles.sub}>
            Apne paise smartly manage karna shuru karo
          </Text>

          {/* Name */}

          <Text style={styles.label}>Full name</Text>

          <View style={styles.field}>
            <MaterialCommunityIcons
              name="account-outline"
              size={20}
              color={colors.muted}
            />

            <TextInput
              style={styles.input}
              placeholder="Your full name"
              placeholderTextColor={colors.muted}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              autoCorrect={false}
              editable={!loading}
            />
          </View>

          {/* Email */}

          <Text style={styles.label}>Email</Text>

          <View style={styles.field}>
            <MaterialCommunityIcons
              name="email-outline"
              size={20}
              color={colors.muted}
            />

            <TextInput
              style={styles.input}
              placeholder="you@example.com"
              placeholderTextColor={colors.muted}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              editable={!loading}
            />
          </View>

          {/* Password */}

          <Text style={styles.label}>Password</Text>

          <View style={styles.field}>
            <MaterialCommunityIcons
              name="lock-outline"
              size={20}
              color={colors.muted}
            />

            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={colors.muted}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!show}
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {/* Confirm Password */}

          <Text style={styles.label}>Confirm password</Text>

          <View style={styles.field}>
            <MaterialCommunityIcons
              name="lock-check-outline"
              size={20}
              color={colors.muted}
            />

            <TextInput
              style={styles.input}
              placeholder="••••••••"
              placeholderTextColor={colors.muted}
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry={!show}
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {/* Show Password */}

          <TouchableOpacity
            style={styles.showRow}
            onPress={() => setShow(!show)}
            disabled={loading}
          >
            <MaterialCommunityIcons
              name={show ? "checkbox-marked" : "checkbox-blank-outline"}
              size={22}
              color={colors.primaryDark}
            />

            <Text style={styles.showText}>Show password</Text>
          </TouchableOpacity>

          {/* Signup Button */}

          <TouchableOpacity
            style={[styles.btn, loading && styles.disabledBtn]}
            onPress={handleSignup}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Create Account</Text>
            )}
          </TouchableOpacity>

          {/* Footer */}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Pehle se account hai? </Text>

            <TouchableOpacity
              onPress={() => router.replace("/Login")}
              disabled={loading}
            >
              <Text style={styles.link}>Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    flexGrow: 1,
    padding: 24,
    paddingBottom: 40,
  },

  back: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
  },

  title: {
    fontSize: 28,
    fontWeight: "800",
    color: colors.text,
  },

  sub: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 6,
    marginBottom: 20,
  },

  label: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
    marginTop: 14,
  },

  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.card,
    borderRadius: 14,
    paddingHorizontal: 14,
    gap: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },

  showRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 14,
  },

  showText: {
    color: colors.muted,
    fontSize: 13,
  },

  btn: {
    marginTop: 24,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 54,
  },

  disabledBtn: {
    opacity: 0.7,
  },

  btnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
  },

  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 24,
  },

  footerText: {
    color: colors.muted,
  },

  link: {
    color: colors.primaryDark,
    fontWeight: "800",
  },
});
