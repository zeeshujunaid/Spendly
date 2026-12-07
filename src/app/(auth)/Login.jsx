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
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { signInWithEmailAndPassword, reload, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

import { auth, firestore } from "../Utils/Firebase";

import Toast from "react-native-toast-message";

const colors = {
  primary: "#10B981",
  primaryDark: "#047857",
  bg: "#F6F8FA",
  card: "#FFFFFF",
  text: "#0F172A",
  muted: "#64748B",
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

export default function Login() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);

  // =========================================
  // MAKE SURE FIRESTORE PROFILE EXISTS
  // (covers users who verified but profile save failed earlier)
  // =========================================

  const ensureProfile = async (user) => {
    try {
      const ref = doc(firestore, "users", user.uid);

      const snap = await withTimeout(getDoc(ref), "Loading profile", 8000);

      if (!snap.exists()) {
        await withTimeout(
          setDoc(ref, {
            uid: user.uid,
            name: user.displayName || "",
            email: (user.email || "").toLowerCase(),
            emailVerified: true,
            createdAt: serverTimestamp(),
          }),
          "Saving profile",
          8000,
        );

        console.log("LOGIN: Missing profile created");
      }
    } catch (error) {
      // Don't block login because of this. Just log it.
      console.log("ENSURE PROFILE ERROR:", error.code, error.message);
    }
  };

  // =========================================
  // LOGIN
  // =========================================

  const handleLogin = async () => {
    if (loading) return;

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      Toast.show({
        type: "error",
        text1: "Missing fields",
        text2: "Please enter email and password.",
      });
      return;
    }

    try {
      setLoading(true);

      // 1. AUTHENTICATE: check email + password with Firebase

      const userCredential = await withTimeout(
        signInWithEmailAndPassword(auth, cleanEmail, password),
        "Login",
        20000,
      );

      const user = userCredential?.user;

      // Make sure authentication really succeeded
      if (!user || !auth.currentUser) {
        throw new Error("Authentication failed. Please try again.");
      }

      // 2. Refresh user data so emailVerified is up to date

      try {
        await withTimeout(reload(user), "Refreshing account");
      } catch (reloadError) {
        console.log(
          "LOGIN RELOAD ERROR:",
          reloadError.code,
          reloadError.message,
        );
      }

      const currentUser = auth.currentUser || user;

      // 3. NOT VERIFIED -> send to Verify Email screen

      if (!currentUser.emailVerified) {
        Toast.show({
          type: "info",
          text1: "Email not verified",
          text2: "Please verify your email to continue.",
        });

        router.replace({
          pathname: "/Verifyemail",
          params: {
            name: currentUser.displayName || "",
            email: currentUser.email || cleanEmail,
          },
        });

        return;
      }

      // 4. VERIFIED -> refresh token so Firestore rules see email_verified

      await withTimeout(currentUser.getIdToken(true), "Refreshing session");

      // 5. Make sure the Firestore profile exists

      await ensureProfile(currentUser);

      Toast.show({
        type: "success",
        text1: "Welcome back!",
        text2: "Login successful.",
      });

      router.replace("/(tabs)/Home");
    } catch (error) {
      console.log("Login error:", error.code, error.message);

      let message = error.message || "Something went wrong. Please try again.";

      if (
        error.code === "auth/invalid-credential" ||
        error.code === "auth/wrong-password" ||
        error.code === "auth/user-not-found"
      ) {
        message = "Incorrect email or password.";
      } else if (error.code === "auth/invalid-email") {
        message = "Please enter a valid email address.";
      } else if (error.code === "auth/user-disabled") {
        message = "This account has been disabled.";
      } else if (error.code === "auth/network-request-failed") {
        message = "Check your internet connection.";
      } else if (error.code === "auth/too-many-requests") {
        message = "Too many attempts. Please try again later.";
      }

      // If login failed halfway, make sure nobody stays half signed-in
      try {
        // (the "not verified" redirect returns earlier, so it never gets here)
        if (auth.currentUser) {
          await signOut(auth);
        }
      } catch (signOutError) {
        console.log("Sign out error:", signOutError);
      }

      Toast.show({
        type: "error",
        text1: "Login failed",
        text2: message,
      });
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
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.back}
            disabled={loading}
          >
            <MaterialCommunityIcons
              name="arrow-left"
              size={24}
              color={colors.text}
            />
          </TouchableOpacity>

          <Text style={styles.title}>Welcome back 👋</Text>

          <Text style={styles.sub}>Apne Spendly account mein login karo</Text>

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
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
              value={email}
              onChangeText={setEmail}
              editable={!loading}
            />
          </View>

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
              secureTextEntry={!show}
              autoCapitalize="none"
              value={password}
              onChangeText={setPassword}
              editable={!loading}
            />

            <TouchableOpacity onPress={() => setShow(!show)} disabled={loading}>
              <MaterialCommunityIcons
                name={show ? "eye-off-outline" : "eye-outline"}
                size={20}
                color={colors.muted}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.forgot}
            onPress={() => router.push("/ForgotPassword")}
            disabled={loading}
          >
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.btn, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.btnText}>Login</Text>
            )}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Account nahi hai? </Text>

            <TouchableOpacity
              onPress={() => router.replace("/Signup")}
              disabled={loading}
            >
              <Text style={styles.link}>Sign up</Text>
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
    padding: 24,
    flexGrow: 1,
    justifyContent: "center",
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
    marginBottom: 24,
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
    borderColor: "#E2E8F0",
  },

  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: colors.text,
  },

  forgot: {
    alignSelf: "flex-end",
    marginTop: 12,
  },

  forgotText: {
    color: colors.primaryDark,
    fontWeight: "700",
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
