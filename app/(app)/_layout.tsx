import {
  initFirebaseAnalytics,
  setAnalyticsImplementation,
  setUserId,
} from "@/src/core/analytics";
import { AppScreenWrapper } from "@/src/core/ui/AppScreenWrapper";
import { useSession } from "@/core/hooks/useSession";
import { configureRevenueCat, identifyRevenueCatUser } from "@/src/features/subscriptions/data/revenueCatService";
import { Stack, router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect, useRef } from "react";
import { ActivityIndicator, View } from "react-native";

export default function AppLayout() {
  const { session, isLoading: isSessionLoading } = useSession();
  const didConfigure = useRef(false);
  const didInitAnalytics = useRef(false);

  useEffect(() => {
    if (didInitAnalytics.current) return;
    didInitAnalytics.current = true;
    initFirebaseAnalytics().then((impl) => {
      if (impl) setAnalyticsImplementation(impl);
    });
  }, []);

  useEffect(() => {
    if (isSessionLoading) return;
    if (!session?.user?.id) {
      router.replace("/(auth)/sign-in");
      return;
    }
  }, [isSessionLoading, session?.user?.id]);

  useEffect(() => {
    if (!session?.user?.id) return;
    setUserId(session.user.id);
    (async () => {
      if (!didConfigure.current) {
        didConfigure.current = true;
        await configureRevenueCat();
      }
      await identifyRevenueCatUser(session.user.id);
    })();
  }, [session?.user?.id]);

  useEffect(() => {
    if (!isSessionLoading && session?.user?.id) {
      SplashScreen.hideAsync();
    }
  }, [isSessionLoading, session?.user?.id]);

  if (isSessionLoading || !session?.user?.id) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#FAFAF9" }}>
        <ActivityIndicator size="large" color="#34C759" />
      </View>
    );
  }

  return (
    <AppScreenWrapper>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="week" />
        <Stack.Screen name="list" />
        <Stack.Screen name="recipe" />
        <Stack.Screen
          name="paywall"
          options={{
            headerShown: false,
            presentation: "card",
          }}
        />
        <Stack.Screen
          name="preferences-setup"
          options={{ headerShown: false }}
        />
        <Stack.Screen name="settings" />
      </Stack>
    </AppScreenWrapper>
  );
}
