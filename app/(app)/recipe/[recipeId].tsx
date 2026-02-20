import { useRecipeVM } from "@/src/features/recipes/view-model/useRecipeVM";
import { RecipeDetailsView } from "@/src/features/recipes/view/RecipeDetailsView";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function RecipeScreen() {
  const { recipeId } = useLocalSearchParams<{ recipeId: string | string[] }>();
  const router = useRouter();
  const normalizedRecipeId = Array.isArray(recipeId) ? recipeId[0] : recipeId;
  const { recipe, isLoading, error } = useRecipeVM(normalizedRecipeId ?? "");

  const handleBack = () => {
    router.back();
  };

  const handleFavorite = () => {
    // TODO: Implement favorite logic
    console.log("Favorite toggled for recipe:", recipeId);
  };

  const handleStartCooking = () => {
    if (!normalizedRecipeId) return;
    router.push({
      pathname: "/(app)/recipe/cook/[recipeId]",
      params: { recipeId: normalizedRecipeId },
    });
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
    <RecipeDetailsView
      title={recipe.name}
      prepTime={`${recipe.prepTime ?? 30} min`}
      difficulty={(recipe.mealType ?? "meal").toUpperCase()}
      aiChefTip={recipe.aiTip}
      imageUrl={recipe.imageUrl}
      ingredients={recipe.ingredients.map((ingredient) => ({
        name: ingredient.name,
        quantity:
          ingredient.quantity !== undefined
            ? `${ingredient.quantity} ${ingredient.unit ?? ""}`.trim()
            : ingredient.unit,
      }))}
      onBack={handleBack}
      onFavorite={handleFavorite}
      onStartCooking={handleStartCooking}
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
