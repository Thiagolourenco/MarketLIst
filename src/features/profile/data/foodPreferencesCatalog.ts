import type { TranslationKey } from "@/src/core/i18n/translations";

export interface FoodPreferenceOption {
  id: string;
  label: string;
  labelKey: TranslationKey;
  color: string;
  bgColor: string;
}

/**
 * Catálogo fixo de preferências alimentares.
 * A IA usará estas preferências ao gerar planos semanais.
 */
export const FOOD_PREFERENCES_CATALOG: FoodPreferenceOption[] = [
  { id: "vegetarian", label: "Vegetarian", labelKey: "preferences.option.vegetarian", color: "#34C759", bgColor: "#E8F8EB" },
  { id: "low_carb", label: "Low Carb", labelKey: "preferences.option.lowCarb", color: "#FF9500", bgColor: "#FFF4E6" },
  { id: "budget_friendly", label: "Budget Friendly", labelKey: "preferences.option.budgetFriendly", color: "#007AFF", bgColor: "#E6F2FF" },
  { id: "gluten_free", label: "Gluten Free", labelKey: "preferences.option.glutenFree", color: "#8B5CF6", bgColor: "#EDE9FE" },
  { id: "keto", label: "Keto", labelKey: "preferences.option.keto", color: "#EC4899", bgColor: "#FCE7F3" },
  { id: "high_protein", label: "High Protein", labelKey: "preferences.option.highProtein", color: "#0EA5E9", bgColor: "#E0F2FE" },
  { id: "dairy_free", label: "Dairy Free", labelKey: "preferences.option.dairyFree", color: "#F59E0B", bgColor: "#FFFBEB" },
  { id: "vegan", label: "Vegan", labelKey: "preferences.option.vegan", color: "#059669", bgColor: "#D1FAE5" },
];

export function getFoodPreferenceOptionById(id: string) {
  return FOOD_PREFERENCES_CATALOG.find((option) => option.id === id) ?? null;
}
