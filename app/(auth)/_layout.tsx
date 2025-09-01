import { Stack } from "expo-router";
import { useAuth } from "@/contexts/AuthContext";
import { useEffect } from "react";
import { router } from "expo-router";

export default function AuthLayout() {
  const { user, loading, isFirstTimeUser } = useAuth();

  useEffect(() => {
    if (!loading && user) {
      if (isFirstTimeUser) {
        router.replace('/profile-setup');
      } else {
        router.replace('/(tabs)');
      }
    }
  }, [user, loading, isFirstTimeUser]);

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="signup" />
      <Stack.Screen name="otp" />
    </Stack>
  );
}