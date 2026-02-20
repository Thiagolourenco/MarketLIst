export interface FoodPreferenceOption {
  id: string;
  label: string;
  color: string;
  bgColor: string;
}

/**
 * Catálogo fixo de preferências alimentares.
 * A IA usará estas preferências ao gerar planos semanais.
 */
export const FOOD_PREFERENCES_CATALOG: FoodPreferenceOption[] = [
  { id: "vegetarian", label: "Vegetarian", color: "#34C759", bgColor: "#E8F8EB" },
  { id: "low_carb", label: "Low Carb", color: "#FF9500", bgColor: "#FFF4E6" },
  { id: "budget_friendly", label: "Budget Friendly", color: "#007AFF", bgColor: "#E6F2FF" },
  { id: "gluten_free", label: "Gluten Free", color: "#8B5CF6", bgColor: "#EDE9FE" },
  { id: "keto", label: "Keto", color: "#EC4899", bgColor: "#FCE7F3" },
  { id: "high_protein", label: "High Protein", color: "#0EA5E9", bgColor: "#E0F2FE" },
  { id: "dairy_free", label: "Dairy Free", color: "#F59E0B", bgColor: "#FFFBEB" },
  { id: "vegan", label: "Vegan", color: "#059669", bgColor: "#D1FAE5" },
];
