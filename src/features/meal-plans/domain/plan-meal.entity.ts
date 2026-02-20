export interface PlanMeal {
  id: string;
  planId: string;
  dayIndex: number; // 0-6
  mealType: "lunch" | "dinner";
  isCompleted: boolean;
  completedAt?: Date;
  title: string;
  summary?: string;
  prepTimeMinutes: number;
  imagePrompt?: string;
  imageUrl?: string;
  aiTip?: string;
  ingredients: PlanMealIngredient[];
  steps: PlanMealStep[];
  createdAt: Date;
}

export interface PlanMealIngredient {
  id: string;
  mealId: string;
  name: string;
  quantity?: string;
  unit?: string;
  isFromList: boolean;
  sortOrder: number;
}

export interface PlanMealStep {
  id: string;
  mealId: string;
  stepNumber: number;
  title?: string;
  description: string;
  estimatedMinutes?: number;
}
