export interface Recipe {
  id: string;
  planId?: string;
  sortOrder?: number;
  name: string;
  description?: string;
  instructions: string[];
  ingredients: RecipeIngredient[];
  prepTime?: number; // in minutes
  mealType?: string;
  imagePrompt?: string;
  aiTip?: string;
  cookTime?: number; // in minutes
  servings?: number;
  imageUrl?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface RecipeIngredient {
  name: string;
  quantity?: number;
  unit?: string;
}
