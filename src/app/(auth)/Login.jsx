import React, { useEffect, useRef, useState } from "react";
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
  Animated,
  Easing,
} from "react-native";

import { SafeAreaView } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

import { signInWithEmailAndPassword, reload, signOut } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

import { auth, firestore } from "../Utils/Firebase";

import Toast from "react-native-toast-message";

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

  // Entrance animation
  const screenOpacity = useRef(new Animated.Value(0)).current;
  const screenTranslate = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(screenOpacity, {
        toValue: 1,
        duration: 700,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.timing(screenTranslate, {
        toValue: 0,
        duration: 700,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  // Ensure Firestore profile exists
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
      console.log("ENSURE PROFILE ERROR:", error.code, error.message);
    }
  };

  // Login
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

      const userCredential = await withTimeout(
        signInWithEmailAndPassword(auth, cleanEmail, password),
        "Login",
        20000,
      );

      const user = userCredential?.user;

      if (!user || !auth.currentUser) {
        throw new Error("Authentication failed. Please try again.");
      }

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

      await withTimeout(currentUser.getIdToken(true), "Refreshing session");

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

      try {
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

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.container}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Animated.View
            style={{
              opacity: screenOpacity,
              transform: [{ translateY: screenTranslate }],
            }}
          >
            {/* Branding */}
            <View style={styles.header}>
              <View style={styles.logo}>
                <Text style={styles.logoDollar}>$</Text>
              </View>

              <Text style={styles.brand}>
                <Text style={styles.gold}>$</Text>
                <Text style={styles.brandWhite}>pendly</Text>
              </Text>

              <Text style={styles.tagline}>Track smarter. Spend better.</Text>
            </View>

            {/* Heading */}
            <View style={styles.heading}>
              <Text style={styles.title}>Welcome back!</Text>
              <Text style={styles.sub}>
                Login to manage your money smarter.
              </Text>
            </View>

            {/* Form */}
            <View style={styles.form}>
              <Text style={styles.label}>Email address</Text>

              <View style={styles.field}>
                <MaterialCommunityIcons
                  name="email-outline"
                  size={21}
                  color={colors.primary}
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
                  size={21}
                  color={colors.primary}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Enter your password"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!show}
                  autoCapitalize="none"
                  value={password}
                  onChangeText={setPassword}
                  editable={!loading}
                />

                <TouchableOpacity
                  onPress={() => setShow(!show)}
                  disabled={loading}
                >
                  <MaterialCommunityIcons
                    name={show ? "eye-off-outline" : "eye-outline"}
                    size={21}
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

              {/* Login Button */}
              <TouchableOpacity
                style={[styles.btn, loading && { opacity: 0.7 }]}
                onPress={handleLogin}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color="#080B14" />
                ) : (
                  <>
                    <Text style={styles.btnText}>Login</Text>
                    <MaterialCommunityIcons
                      name="arrow-right"
                      size={21}
                      color="#080B14"
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>

              <TouchableOpacity
                onPress={() => router.replace("/Signup")}
                disabled={loading}
              >
                <Text style={styles.link}>Sign up</Text>
              </TouchableOpacity>
            </View>

            {/* Security */}
            <View style={styles.security}>
              <MaterialCommunityIcons
                name="shield-check-outline"
                size={16}
                color={colors.primary}
              />
              <Text style={styles.securityText}>
                Your financial data stays private
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },

  container: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: 25,
    paddingVertical: 30,
  },

  // Branding
  header: {
    alignItems: "center",
    marginBottom: 42,
  },

  logo: {
    width: 76,
    height: 76,
    borderRadius: 25,
    backgroundColor: colors.goldSoft,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  logoDollar: {
    fontSize: 48,
    fontWeight: "900",
    color: colors.primary,
  },

  brand: {
    fontSize: 37,
    fontWeight: "900",
    letterSpacing: -1.5,
  },

  gold: {
    color: colors.primary,
  },

  brandWhite: {
    color: colors.text,
  },

  tagline: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 6,
    letterSpacing: 0.5,
  },

  // Heading
  heading: {
    marginBottom: 25,
  },

  title: {
    fontSize: 29,
    fontWeight: "900",
    color: colors.text,
  },

  sub: {
    fontSize: 14,
    color: colors.muted,
    marginTop: 7,
  },

  // Form
  form: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 19,
    borderWidth: 1,
    borderColor: colors.border,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 9,
    marginTop: 13,
  },

  field: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.input,
    borderRadius: 14,
    paddingHorizontal: 14,
    gap: 11,
    borderWidth: 1,
    borderColor: colors.border,
  },

  input: {
    flex: 1,
    paddingVertical: 15,
    fontSize: 14,
    color: colors.text,
  },

  forgot: {
    alignSelf: "flex-end",
    marginTop: 15,
  },

  forgotText: {
    color: colors.primary,
    fontWeight: "700",
    fontSize: 13,
  },

  // Button
  btn: {
    marginTop: 27,
    backgroundColor: colors.primary,
    paddingVertical: 17,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    minHeight: 56,
    shadowColor: colors.primary,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },

  btnText: {
    color: colors.bg,
    fontSize: 16,
    fontWeight: "900",
  },

  // Footer
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 29,
  },

  footerText: {
    color: colors.muted,
    fontSize: 14,
  },

  link: {
    color: colors.primary,
    fontWeight: "900",
    fontSize: 14,
  },

  security: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 27,
  },

  securityText: {
    color: colors.muted,
    fontSize: 11,
  },
});
