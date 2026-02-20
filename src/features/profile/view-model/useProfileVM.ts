import {
  cancelMealOfTheDayNotification,
  scheduleMealOfTheDayNotification,
} from "@/core/services/mealOfTheDayService";
import { useSession } from "@/core/hooks/useSession";
import { supabase } from "@/core/lib/supabase";
import { useCallback, useEffect, useState } from "react";

export type SubscriptionPlan = "FREE" | "PRO";

export interface FoodPreference {
  label: string;
  color: string;
  bgColor: string;
}

export interface ProfileData {
  userName: string;
  userEmail: string;
  userAvatar: string | null;
  currentPlan: SubscriptionPlan;
  preferences: FoodPreference[];
}

const DEFAULT_PREFERENCES: FoodPreference[] = [
  { label: "Vegetarian", color: "#34C759", bgColor: "#E8F8EB" },
  { label: "Low Carb", color: "#FF9500", bgColor: "#FFF4E6" },
  { label: "Budget Friendly", color: "#007AFF", bgColor: "#E6F2FF" },
];

function mapSubscriptionStatus(status: string | null | undefined): SubscriptionPlan {
  if (status === "pro" || status === "premium") return "PRO";
  return "FREE";
}

function parseMealOfTheDayEnabled(prefs: unknown): boolean {
  if (!prefs || typeof prefs !== "object") return false;
  const raw = prefs as Record<string, unknown>;
  return raw.meal_of_the_day_enabled === true;
}

function parsePreferences(prefs: unknown): FoodPreference[] {
  if (!prefs || typeof prefs !== "object") return [];
  const raw = prefs as Record<string, unknown>;
  const dietary = raw.dietary_tags;
  if (Array.isArray(dietary) && dietary.length > 0) {
    return dietary
      .filter(
        (item): item is FoodPreference =>
          item && typeof item === "object" && "label" in item
      )
      .map((item) => ({
        label: String(item.label),
        color: String(item.color ?? "#34C759"),
        bgColor: String(item.bgColor ?? "#E8F8EB"),
      }));
  }
  return [];
}

export function useProfileVM() {
  const { session, isLoading: isSessionLoading } = useSession();
  const [profile, setProfile] = useState<{
    full_name: string | null;
    name: string | null;
    avatar_url: string | null;
    subscription_status: string | null;
    preferences: unknown;
  } | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState(true);
  const [profileError, setProfileError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    const userId = session?.user?.id;
    if (!userId) {
      setProfile(null);
      setIsProfileLoading(false);
      return;
    }
    setIsProfileLoading(true);
    setProfileError(null);
    try {
      const { data, error } = await supabase
        .from("user_profiles")
        .select("full_name, name, avatar_url, subscription_status, preferences")
        .eq("id", userId)
        .maybeSingle();

      if (error) {
        setProfileError(error.message);
        setProfile(null);
        return;
      }
      setProfile(data);
    } catch {
      setProfileError("Erro ao carregar perfil");
      setProfile(null);
    } finally {
      setIsProfileLoading(false);
    }
  }, [session?.user?.id]);

  useEffect(() => {
    if (!isSessionLoading) {
      fetchProfile();
    } else {
      setIsProfileLoading(true);
    }
  }, [isSessionLoading, fetchProfile]);

  // Sync notification schedule when profile has meal_of_the_day enabled
  useEffect(() => {
    if (!profile) return;
    const enabled = parseMealOfTheDayEnabled(profile.preferences);
    if (enabled) {
      scheduleMealOfTheDayNotification();
    }
  }, [profile?.preferences]);

  // Deriva os dados para a view
  const userName = (() => {
    const metadata = session?.user?.user_metadata;
    const metadataName = metadata?.name || metadata?.full_name;
    if (metadataName && String(metadataName).trim()) return String(metadataName).trim();

    const profileName = profile?.name || profile?.full_name;
    if (profileName && String(profileName).trim()) return String(profileName).trim();

    const email = session?.user?.email;
    if (email) {
      const part = email.split("@")[0];
      return part.charAt(0).toUpperCase() + part.slice(1);
    }
    return "User";
  })();

  const userEmail = session?.user?.email ?? "";

  const userAvatar =
    session?.user?.user_metadata?.avatar_url ||
    session?.user?.user_metadata?.picture ||
    profile?.avatar_url ||
    null;

  const currentPlan = mapSubscriptionStatus(profile?.subscription_status);

  const preferences = parsePreferences(profile?.preferences);
  const mealOfTheDayEnabled = parseMealOfTheDayEnabled(profile?.preferences);

  const setMealOfTheDayEnabled = useCallback(
    async (enabled: boolean) => {
      const userId = session?.user?.id;
      if (!userId) return;
      try {
        const { data: current } = await supabase
          .from("user_profiles")
          .select("preferences")
          .eq("id", userId)
          .maybeSingle();
        const existing = (current?.preferences ?? {}) as Record<string, unknown>;
        const merged = { ...existing, meal_of_the_day_enabled: enabled };
        const { error } = await supabase
          .from("user_profiles")
          .update({ preferences: merged, updated_at: new Date().toISOString() })
          .eq("id", userId);
        if (error) return;
        if (enabled) {
          await scheduleMealOfTheDayNotification();
        } else {
          await cancelMealOfTheDayNotification();
        }
        setProfile((prev) =>
          prev ? { ...prev, preferences: merged } : null
        );
      } catch {
        // ignore
      }
    },
    [session?.user?.id]
  );

  const isLoading = isSessionLoading || isProfileLoading;

  return {
    userName,
    userEmail,
    userAvatar,
    currentPlan,
    preferences,
    mealOfTheDayEnabled,
    setMealOfTheDayEnabled,
    isLoading,
    error: profileError,
    refresh: fetchProfile,
  };
}
