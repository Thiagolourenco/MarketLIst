import { CookingModeView } from "@/src/features/recipes/view/CookingModeView";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useMemo } from "react";

type CookingIngredient = { name: string; quantity?: string };

function parseStringArray(value: string | string[] | undefined): string[] {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => String(item ?? "").trim()).filter(Boolean);
  } catch {
    return [];
  }
}

function parseIngredients(value: string | string[] | undefined): CookingIngredient[] {
  const raw = Array.isArray(value) ? value[0] : value;
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => ({
        name: String(item?.name ?? "").trim(),
        quantity: item?.quantity ? String(item.quantity).trim() : undefined,
      }))
      .filter((item) => item.name.length > 0);
  } catch {
    return [];
  }
}

export default function PhotoCookingModeScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    recipeName?: string | string[];
    prepTimeMinutes?: string | string[];
    steps?: string | string[];
    ingredients?: string | string[];
    imageUrl?: string | string[];
  }>();

  const recipeName = useMemo(() => {
    const value = Array.isArray(params.recipeName) ? params.recipeName[0] : params.recipeName;
    return value?.trim() || "Receita do dia";
  }, [params.recipeName]);

  const prepTimeMinutes = useMemo(() => {
    const value = Array.isArray(params.prepTimeMinutes)
      ? params.prepTimeMinutes[0]
      : params.prepTimeMinutes;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 30;
  }, [params.prepTimeMinutes]);

  const steps = useMemo(() => parseStringArray(params.steps), [params.steps]);
  const ingredients = useMemo(
    () => parseIngredients(params.ingredients),
    [params.ingredients],
  );
  const imageUrl = useMemo(() => {
    const value = Array.isArray(params.imageUrl) ? params.imageUrl[0] : params.imageUrl;
    return value || undefined;
  }, [params.imageUrl]);

  return (
    <CookingModeView
      recipeName={recipeName}
      steps={steps}
      prepTimeMinutes={prepTimeMinutes}
      ingredients={ingredients}
      imageUrl={imageUrl}
      onBack={() => router.back()}
      onFinish={() => router.replace("/(app)/home")}
    />
  );
}
