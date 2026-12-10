
import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";


export default function Welcome() {
  const router = useRouter();
  const [typedText, setTypedText] = useState("");

  const dollarScale = useRef(new Animated.Value(0.3)).current;
  const dollarOpacity = useRef(new Animated.Value(0)).current;

  const introOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let typingTimeout;

    
    Animated.parallel([
      Animated.spring(dollarScale, {
        toValue: 1,
        friction: 5,
        tension: 50,
        useNativeDriver: true,
      }),

      Animated.timing(dollarOpacity, {
        toValue: 1,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start(() => {
      // Wait 2 seconds
      typingTimeout = setTimeout(() => {
        // Hide big dollar
        Animated.timing(dollarOpacity, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }).start(() => {
          // Start typing Spendly
          const text = "$pendly";
          let index = 0;

          const typeNextLetter = () => {
            if (index < text.length) {
              setTypedText(text.slice(0, index + 1));
              index++;

              typingTimeout = setTimeout(typeNextLetter, 180);
            }
          };

          typeNextLetter();
        });
      }, 2000);
    });

    return () => {
      clearTimeout(typingTimeout);
    };
  }, []);

  return (
    <View style={styles.container}>
      {/* Big Golden Dollar */}
      <Animated.Text
        style={[
          styles.dollar,
          {
            opacity: dollarOpacity,
            transform: [{ scale: dollarScale }],
          },
        ]}
      >
        $
      </Animated.Text>

      {/* Letter by Letter Branding */}
      <View style={styles.brandContainer}>
        {typedText.length > 0 && (
          <Text style={styles.brand}>
            <Text style={styles.gold}>
              {typedText.charAt(0)}
            </Text>
            <Text style={styles.white}>
              {typedText.slice(1)}
            </Text>
            <Text style={styles.cursor}>|</Text>
          </Text>
        )}
      </View>
      <TouchableOpacity onPress={() => router.push("/(auth)/Login")}>
        <Text>
          Next
        </Text>
      </TouchableOpacity>
    </View>


  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#080B14",
    alignItems: "center",
    justifyContent: "center",
  },

  dollar: {
    position: "absolute",
    fontSize: 125,
    fontWeight: "900",
    color: "#FBBF24",
    textShadowColor: "#FBBF24",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 30,
  },

  brandContainer: {
    minHeight: 85,
    justifyContent: "center",
    alignItems: "center",
  },

  brand: {
    fontSize: 65,
    fontWeight: "900",
    letterSpacing: -2,
  },

  gold: {
    color: "#FBBF24",
  },

  white: {
    color: "#FFFFFF",
  },

  cursor: {
    color: "#FBBF24",
    fontWeight: "300",
  },
});
