import { Stack } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { router } from "expo-router";
import { View, ActivityIndicator } from "react-native";

export default function AuthLayout() {
  const { user, loading, isFirstTimeUser } = useAuth();

  useEffect(() => {
    console.log('🔄 AuthLayout state:', { user: !!user, loading, isFirstTimeUser });

    if (!loading && user) {
      console.log('🚀 User logged in - navigating immediately');

      setTimeout(() => {
        if (isFirstTimeUser === true) {
          console.log('🚀 Redirecting to profile setup');
          router.replace('/profile-setup');
        } else if (isFirstTimeUser === false) {
          console.log('🚀 Redirecting to main app');
          router.replace('/(tabs)');
        } else {
          console.log('🚀 Assuming first time user - redirecting to profile setup');
          router.replace('/profile-setup');
        }
      }, 1000);
    } else if (!loading && !user) {
      console.log('🚀 No user - staying on auth screens');
    }
  }, [user, loading, isFirstTimeUser]);

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  console.log('🔄 AuthLayout rendering Stack with login screen');

  return (
    <Stack
      screenOptions={{ headerShown: false }}
      initialRouteName="login"
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="otp" />
    </Stack>
  );
}