import { useSession } from "@/core/hooks/useSession";
import { supabase } from "@/core/lib/supabase";
import { useCallback, useEffect, useState } from "react";

export interface FoodPreferenceItem {
  id: string;
  label: string;
  color: string;
  bgColor: string;
}

function parsePreferences(prefs: unknown): FoodPreferenceItem[] {
  if (!prefs || typeof prefs !== "object") return [];
  const raw = prefs as Record<string, unknown>;
  const dietary = raw.dietary_tags;
  if (!Array.isArray(dietary)) return [];
  return dietary
    .filter(
      (item): item is FoodPreferenceItem =>
        item != null &&
        typeof item === "object" &&
        "id" in item &&
        "label" in item,
    )
    .map((item) => ({
      id: String(item.id),
      label: String(item.label),
      color: String(item.color ?? "#34C759"),
      bgColor: String(item.bgColor ?? "#E8F8EB"),
    }));
}

const MAX_PREFERENCES = 6;

export function usePreferencesVM() {
  const { session } = useSession();
  const [preferences, setPreferences] = useState<FoodPreferenceItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const userId = session?.user?.id;

  const fetchPreferences = useCallback(async () => {
    if (!userId) {
      setPreferences([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const { data, error: fetchError } = await supabase
        .from("user_profiles")
        .select("preferences")
        .eq("id", userId)
        .maybeSingle();

      if (fetchError) {
        setError(fetchError.message);
        setPreferences([]);
        return;
      }
      setPreferences(parsePreferences(data?.preferences ?? null));
    } catch {
      setError("Erro ao carregar preferências");
      setPreferences([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchPreferences();
  }, [fetchPreferences]);

  const persistPreferences = useCallback(
    async (items: FoodPreferenceItem[]) => {
      if (!userId) return false;
      setIsSaving(true);
      setError(null);
      try {
        const { data: current } = await supabase
          .from("user_profiles")
          .select("preferences")
          .eq("id", userId)
          .maybeSingle();
        const existing = (current?.preferences ?? {}) as Record<string, unknown>;
        const merged = { ...existing, dietary_tags: items };
        const { error: upsertError } = await supabase
          .from("user_profiles")
          .upsert(
            {
              id: userId,
              preferences: merged,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" },
          );

        if (upsertError) {
          setError(upsertError.message);
          return false;
        }
        setPreferences(items);
        return true;
      } catch {
        setError("Erro ao salvar preferências");
        return false;
      } finally {
        setIsSaving(false);
      }
    },
    [userId],
  );

  const addPreference = useCallback(
    async (item: FoodPreferenceItem) => {
      if (preferences.some((p) => p.id === item.id)) return true;
      if (preferences.length >= MAX_PREFERENCES) return false;
      const next = [...preferences, item];
      return persistPreferences(next);
    },
    [preferences, persistPreferences],
  );

  const removePreference = useCallback(
    async (id: string) => {
      const next = preferences.filter((p) => p.id !== id);
      return persistPreferences(next);
    },
    [preferences, persistPreferences],
  );

  const savePreferences = useCallback(
    (items: FoodPreferenceItem[]) => persistPreferences(items),
    [persistPreferences],
  );

  return {
    preferences,
    isLoading,
    error,
    isSaving,
    maxPreferences: MAX_PREFERENCES,
    addPreference,
    removePreference,
    savePreferences,
    refresh: fetchPreferences,
  };
}
