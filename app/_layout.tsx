import {
    DarkTheme,
    DefaultTheme,
    ThemeProvider,
} from "@react-navigation/native";
import { Stack, router } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect } from "react";
import "react-native-reanimated";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ToastProvider } from "@/core/context/ToastContext";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { I18nProvider } from "@/src/core/i18n";
import { configureRevenueCat } from "@/src/features/subscriptions/data/revenueCatService";

// Mantém a splash nativa visível até escondermos após a navegação inicial
SplashScreen.preventAutoHideAsync();

/** Notification setup - no-op in Expo Go (Android SDK 53+) where expo-notifications is unsupported */
function useNotificationObserver() {
  useEffect(() => {
    let sub: { remove: () => void } | null = null;
    let cancelled = false;
    import("expo-notifications")
      .then((Notifications) => {
        if (cancelled) return;
        Notifications.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowBanner: true,
            shouldShowList: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
          }),
        });
        const redirect = (notification: Notifications.Notification) => {
          const url = notification.request.content.data?.url;
          if (typeof url === "string") router.push(url as any);
        };
        sub = Notifications.addNotificationResponseReceivedListener(
          (response) => redirect(response.notification)
        );
        return Notifications.getLastNotificationResponseAsync();
      })
      .then((response) => {
        if (cancelled || !response?.notification) return;
        const url = response.notification.request.content.data?.url;
        if (typeof url === "string") router.push(url as any);
      })
      .catch(() => {
        // Expo Go on Android SDK 53+ - notifications not supported
      });
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, []);
}

export default function RootLayout() {
  const colorScheme = useColorScheme();
  useNotificationObserver();

  useEffect(() => {
    configureRevenueCat();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
    <SafeAreaProvider>
      <I18nProvider>
        <ThemeProvider value={colorScheme === "dark" ? DarkTheme : DefaultTheme}>
          <ToastProvider>
            <Stack>
              <Stack.Screen name="(auth)" options={{ headerShown: false }} />
              <Stack.Screen name="(app)" options={{ headerShown: false }} />
              <Stack.Screen name="+not-found" />
            </Stack>
            <StatusBar style="auto" />
          </ToastProvider>
        </ThemeProvider>
      </I18nProvider>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
