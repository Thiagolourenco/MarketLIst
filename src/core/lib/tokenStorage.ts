/* eslint-disable @typescript-eslint/no-require-imports */

// Minimal JWT storage helper.
// Uses AsyncStorage when available; otherwise becomes a no-op (app still runs).

type AsyncStorageLike = {
  setItem(key: string, value: string): Promise<void>;
  getItem(key: string): Promise<string | null>;
  removeItem(key: string): Promise<void>;
};

const JWT_KEY = "auth.jwt";
const PENDING_PREFS_KEY = "onboarding.pending_preferences";

let storage: AsyncStorageLike | undefined;
try {
  storage = require("@react-native-async-storage/async-storage")?.default;
} catch {
  storage = undefined;
}

export async function saveJwt(jwt: string) {
  if (!storage) return;
  await storage.setItem(JWT_KEY, jwt);
}

export async function getJwt() {
  if (!storage) return null;
  return storage.getItem(JWT_KEY);
}

export async function clearJwt() {
  if (!storage) return;
  await storage.removeItem(JWT_KEY);
}

export async function savePendingPreferences(ids: string[]): Promise<void> {
  if (!storage) return;
  await storage.setItem(PENDING_PREFS_KEY, JSON.stringify(ids));
}

export async function getPendingPreferences(): Promise<string[] | null> {
  if (!storage) return null;
  try {
    const raw = await storage.getItem(PENDING_PREFS_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export async function clearPendingPreferences(): Promise<void> {
  if (!storage) return;
  await storage.removeItem(PENDING_PREFS_KEY);
}
