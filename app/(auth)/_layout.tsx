import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

// Garante que a primeira tela ao abrir (auth) seja sempre Login, nunca Onboarding
export const unstable_settings = {
  initialRouteName: 'sign-in',
};

export default function AuthLayout() {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    >
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="forgot-password-code" />
      <Stack.Screen name="reset-password" />
    </Stack>
  );
}
