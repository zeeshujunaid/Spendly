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

import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
} from "firebase/auth";

import { auth } from "../Utils/Firebase";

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

export default function Signup() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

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

  // SIGNUP
  const handleSignup = async () => {
    if (loading) return;

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirm) {
      alert("Please fill in all fields.");
      return;
    }

    if (password.length < 6) {
      alert("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirm) {
      alert("Both passwords must match.");
      return;
    }

    try {
      setLoading(true);

      // 1. Create Firebase account
      const credential = await createUserWithEmailAndPassword(
        auth,
        cleanEmail,
        password,
      );

      const user = credential.user;

      // 2. Save name in Firebase Auth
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

      // 4. Navigate to verification screen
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
          message = "This email is already registered. Please login.";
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

      alert(`Signup failed\n\n${message}`);
    } finally {
      setLoading(false);
    }
  };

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
              <Text style={styles.title}>Create account</Text>
              <Text style={styles.sub}>Start managing your money smarter.</Text>
            </View>

            {/* Signup Form */}
            <View style={styles.form}>
              {/* Name */}
              <Text style={styles.label}>Full name</Text>

              <View style={styles.field}>
                <MaterialCommunityIcons
                  name="account-outline"
                  size={21}
                  color={colors.primary}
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
                  size={21}
                  color={colors.primary}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Create password"
                  placeholderTextColor={colors.muted}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  editable={!loading}
                />

                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  disabled={loading}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? "eye-off-outline" : "eye-outline"}
                    size={21}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>

              {/* Confirm Password */}
              <Text style={styles.label}>Confirm password</Text>

              <View style={styles.field}>
                <MaterialCommunityIcons
                  name="lock-check-outline"
                  size={21}
                  color={colors.primary}
                />

                <TextInput
                  style={styles.input}
                  placeholder="Confirm password"
                  placeholderTextColor={colors.muted}
                  value={confirm}
                  onChangeText={setConfirm}
                  secureTextEntry={!showConfirm}
                  autoCapitalize="none"
                  editable={!loading}
                />

                <TouchableOpacity
                  onPress={() => setShowConfirm(!showConfirm)}
                  disabled={loading}
                  activeOpacity={0.7}
                >
                  <MaterialCommunityIcons
                    name={showConfirm ? "eye-off-outline" : "eye-outline"}
                    size={21}
                    color={colors.muted}
                  />
                </TouchableOpacity>
              </View>

              {/* Create Account */}
              <TouchableOpacity
                style={[styles.btn, loading && styles.disabledBtn]}
                onPress={handleSignup}
                disabled={loading}
                activeOpacity={0.8}
              >
                {loading ? (
                  <ActivityIndicator color={colors.bg} />
                ) : (
                  <>
                    <Text style={styles.btnText}>Create Account</Text>

                    <MaterialCommunityIcons
                      name="arrow-right"
                      size={21}
                      color={colors.bg}
                    />
                  </>
                )}
              </TouchableOpacity>
            </View>

            {/* Footer */}
            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>

              <TouchableOpacity
                onPress={() => router.replace("/Login")}
                disabled={loading}
              >
                <Text style={styles.link}>Login</Text>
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
    paddingHorizontal: 25,
    paddingVertical: 25,
    paddingBottom: 40,
  },

  // Branding
  header: {
    alignItems: "center",
    marginBottom: 30,
  },

  logo: {
    width: 68,
    height: 68,
    borderRadius: 22,
    backgroundColor: colors.goldSoft,
    borderWidth: 1,
    borderColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 11,
    shadowColor: colors.primary,
    shadowOpacity: 0.25,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },

  logoDollar: {
    fontSize: 43,
    fontWeight: "900",
    color: colors.primary,
  },

  brand: {
    fontSize: 35,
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
    fontSize: 12,
    color: colors.muted,
    marginTop: 5,
    letterSpacing: 0.5,
  },

  // Heading
  heading: {
    marginBottom: 19,
  },

  title: {
    fontSize: 28,
    fontWeight: "900",
    color: colors.text,
  },

  sub: {
    fontSize: 13,
    color: colors.muted,
    marginTop: 6,
  },

  // Form
  form: {
    backgroundColor: colors.card,
    borderRadius: 24,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
  },

  label: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.text,
    marginBottom: 8,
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
    paddingVertical: 14,
    fontSize: 14,
    color: colors.text,
  },

  showRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    marginTop: 16,
  },

  showText: {
    color: colors.muted,
    fontSize: 13,
    fontWeight: "600",
  },

  // Button
  btn: {
    marginTop: 24,
    backgroundColor: colors.primary,
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: 10,
    minHeight: 55,
    shadowColor: colors.primary,
    shadowOpacity: 0.22,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },

  disabledBtn: {
    opacity: 0.7,
  },

  btnText: {
    color: colors.bg,
    fontSize: 15,
    fontWeight: "900",
  },

  // Footer
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 25,
  },

  footerText: {
    color: colors.muted,
    fontSize: 13,
  },

  link: {
    color: colors.primary,
    fontWeight: "900",
    fontSize: 13,
  },

  security: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
    marginTop: 23,
  },

  securityText: {
    color: colors.muted,
    fontSize: 11,
  },
});
