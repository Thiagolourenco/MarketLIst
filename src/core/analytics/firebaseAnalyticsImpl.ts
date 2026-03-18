/**
 * Implementação de analytics usando React Native Firebase.
 * Requer: npx expo install @react-native-firebase/app @react-native-firebase/analytics
 * e configuração do app (google-services.json / GoogleService-Info.plist).
 * Não funciona no Expo Go; use development build.
 */

import type { AnalyticsImplementation, AnalyticsParams } from "./analytics";

async function getFirebaseAnalytics(): Promise<AnalyticsImplementation | null> {
  try {
    const analytics = await import("@react-native-firebase/analytics").then(
      (m) => m.default(),
    );
    return {
      logEvent(name: string, params?: AnalyticsParams) {
        analytics.logEvent(name, params ?? {});
      },
      setUserId(userId: string | null) {
        if (userId) analytics.setUserId(userId);
      },
    };
  } catch {
    return null;
  }
}

let cached: AnalyticsImplementation | null | undefined = undefined;

/**
 * Inicializa e retorna a implementação Firebase, ou null se não disponível.
 * Chamar uma vez no app (ex.: no root layout) e então setAnalyticsImplementation(result).
 */
export async function initFirebaseAnalytics(): Promise<AnalyticsImplementation | null> {
  if (cached !== undefined) return cached;
  cached = await getFirebaseAnalytics();
  return cached;
}
