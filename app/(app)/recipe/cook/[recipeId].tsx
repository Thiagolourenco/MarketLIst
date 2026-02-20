import { MealPlansRepository } from "@/src/features/meal-plans/data/MealPlansRepository";
import { useRecipeVM } from "@/src/features/recipes/view-model/useRecipeVM";
import { CookingModeView } from "@/src/features/recipes/view/CookingModeView";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function RecipeCookingModeScreen() {
  const { recipeId } = useLocalSearchParams<{ recipeId: string | string[] }>();
  const normalizedRecipeId = Array.isArray(recipeId) ? recipeId[0] : recipeId;
  const router = useRouter();
  const { recipe, isLoading, error } = useRecipeVM(normalizedRecipeId ?? "");
  const mealPlansRepository = new MealPlansRepository();

  const handleFinish = async () => {
    if (!recipe?.planId) {
      router.replace("/(app)/week");
      return;
    }

    try {
      await mealPlansRepository.markMealCompleted(recipe.id);
      const plan = await mealPlansRepository.getById(recipe.planId);
      const nextMeal = plan.meals.find((meal) => !meal.isCompleted);

      router.replace({
        pathname: "/(app)/week/[weekId]",
        params: {
          weekId: recipe.planId,
          nextMealId: nextMeal?.id,
        },
      });
    } catch {
      router.replace("/(app)/week");
    }
  };

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#34C759" />
      </View>
    );
  }

  if (error || !recipe) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>{error || "Recipe not found"}</Text>
      </View>
    );
  }

  return (
    <CookingModeView
      recipeName={recipe.name}
      steps={recipe.instructions}
      prepTimeMinutes={recipe.prepTime}
      imageUrl={recipe.imageUrl}
      ingredients={recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantity:
          ingredient.quantity !== undefined
            ? `${ingredient.quantity} ${ingredient.unit ?? ""}`.trim()
            : ingredient.unit,
      }))}
      onBack={() => router.back()}
      onFinish={handleFinish}
    />
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FAFAF9",
    paddingHorizontal: 24,
  },
  errorText: {
    color: "#B91C1C",
    textAlign: "center",
  },
});
