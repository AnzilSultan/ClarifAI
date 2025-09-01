import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { ReminderProvider } from "@/contexts/ReminderContext";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();

function RootLayoutNav() {
  return (
    <Stack screenOptions={{ headerBackTitle: "Back" }}>
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="profile-setup" options={{ 
        headerShown: false,
        gestureEnabled: false
      }} />
      <Stack.Screen name="emergency" options={{ 
        title: "Emergency Alert",
        presentation: "modal",
        headerStyle: { backgroundColor: "#EF4444" },
        headerTintColor: "white"
      }} />
      <Stack.Screen name="chat/[reportId]" options={{ 
        title: "AI Assistant",
        headerStyle: { backgroundColor: "#2563EB" },
        headerTintColor: "white"
      }} />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <LanguageProvider>
          <AuthProvider>
            <ReminderProvider>
              <RootLayoutNav />
            </ReminderProvider>
          </AuthProvider>
        </LanguageProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}