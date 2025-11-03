import 'react-native-gesture-handler';
import 'react-native-reanimated';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { ReminderProvider } from '@/contexts/ReminderContext';
import { SettingsProvider } from '@/contexts/SettingsContext';
import GestureManager from '@/components/GestureManager';
import { setupNotifications } from '@/services/notificationService';


const queryClient = new QueryClient();

function RootLayoutNav() {
  console.log('🚀 RootLayoutNav component is rendering!');
  
  const { user, loading } = useAuth();
  console.log('🔄 RootLayoutNav auth state:', { user: !!user, loading });

  console.log('🔄 RootLayoutNav rendering Stack...');
  
  return (
    <Stack 
      screenOptions={{ headerBackTitle: "Back" }}
      initialRouteName="index"
    >
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="(auth)" options={{ headerShown: false }} />
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="profile-setup" options={{ 
        headerShown: false,
        gestureEnabled: false
      }} />
      <Stack.Screen name="emergency-contacts" options={{ headerShown: false }} />
      <Stack.Screen name="personal-info" options={{ headerShown: false }} />
      <Stack.Screen name="notifications" options={{ headerShown: false }} />
      <Stack.Screen name="contact-support" options={{ headerShown: false }} />
      <Stack.Screen name="about" options={{ headerShown: false }} />
      <Stack.Screen name="gestures" options={{ headerShown: false }} />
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
  console.log('🚀 RootLayout is rendering!');
  useEffect(() => {
    setupNotifications().catch(() => {});
  }, []);
  
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AuthProvider>
          <LanguageProvider>
            <ReminderProvider>
              <SettingsProvider>
                <GestureManager />
                <RootLayoutNavSimple />
              </SettingsProvider>
            </ReminderProvider>
          </LanguageProvider>
        </AuthProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}

function RootLayoutNavSimple() {
  console.log('🚀 RootLayoutNavSimple is rendering!');
  console.log('🔄 Going directly to auth (login)');
  
  return (
    <Stack 
      screenOptions={{ 
        headerBackTitle: "Back",
        headerShown: false 
      }}
      initialRouteName="(auth)"
    >
      <Stack.Screen 
        name="(auth)" 
        options={{ 
          headerShown: false
        }} 
      />
      <Stack.Screen 
        name="(tabs)" 
        options={{ 
          headerShown: false
        }} 
      />
      <Stack.Screen 
        name="profile-setup" 
        options={{ 
          headerShown: false,
          gestureEnabled: false
        }} 
      />
    </Stack>
  );
}