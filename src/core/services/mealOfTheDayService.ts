import { Platform } from "react-native";

const MEAL_OF_THE_DAY_CHANNEL_ID = "meal-of-the-day";
const MEAL_OF_THE_DAY_NOTIFICATION_ID = "meal-of-the-day-daily";

const CONTENT = {
  title: "ListByMarket",
  body: "Sua sugestão de refeição do dia está pronta!",
  data: { url: "/(app)/week" },
} as const;

/** Lazy load expo-notifications - returns null in Expo Go (Android SDK 53+) where it's unsupported */
async function getNotifications() {
  try {
    return await import("expo-notifications");
  } catch {
    return null;
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  const Notifications = await getNotifications();
  if (!Notifications) return false;
  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  return finalStatus === "granted";
}

export async function scheduleMealOfTheDayNotification(): Promise<boolean> {
  const Notifications = await getNotifications();
  if (!Notifications) return false;
  const granted = await requestNotificationPermissions();
  if (!granted) return false;
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(MEAL_OF_THE_DAY_CHANNEL_ID, {
      name: "Refeição do dia",
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#34C759",
    });
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(
      MEAL_OF_THE_DAY_NOTIFICATION_ID
    );
    await Notifications.scheduleNotificationAsync({
      content: {
        ...CONTENT,
        ...(Platform.OS === "android" && {
          channelId: MEAL_OF_THE_DAY_CHANNEL_ID,
        }),
      },
      trigger: {
        hour: 17,
        minute: 0,
        repeats: true,
      },
      identifier: MEAL_OF_THE_DAY_NOTIFICATION_ID,
    });
    return true;
  } catch {
    return false;
  }
}

export async function cancelMealOfTheDayNotification(): Promise<void> {
  const Notifications = await getNotifications();
  if (!Notifications) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(
      MEAL_OF_THE_DAY_NOTIFICATION_ID
    );
  } catch {
    // ignore
  }
}
