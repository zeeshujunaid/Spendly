import { Stack } from "expo-router";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Toast from "react-native-toast-message";
import * as NavigationBar from "expo-navigation-bar";

import { AuthProvider } from "../app/context/Authcontext";

export default function RootLayout() {
  useEffect(() => {
    NavigationBar.setVisibilityAsync("hidden");
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen
            name="add-expense"
            options={{ presentation: "modal" }}
          />
        </Stack>

        <StatusBar hidden />
        <Toast />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}
