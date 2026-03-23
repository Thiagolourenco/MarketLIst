import { WeekPlanView } from "@/src/features/meal-plans/view/WeekPlanView";
import { useWeekPlanVM } from "@/src/features/meal-plans/view-model/useWeekPlanVM";
import { useI18n } from "@/src/core/i18n";
import { format } from "date-fns";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";

export default function WeekPlanScreen() {
  const { tr } = useI18n();
  const router = useRouter();
  const { weekId, nextMealId } = useLocalSearchParams<{
    weekId: string;
    nextMealId?: string | string[];
  }>() as {
    weekId: string;
    nextMealId?: string | string[];
  };
  const normalizedNextMealId = Array.isArray(nextMealId) ? nextMealId[0] : nextMealId;
  const { plan, isLoading, refresh } = useWeekPlanVM(weekId);

  const meals = getOrderedMeals(plan?.meals ?? [], normalizedNextMealId);
  const todayMeal = meals[0];
  const upcomingMeals = meals.slice(1).map((meal) => ({
    id: meal.id,
    title: meal.title,
    day: dayLabel(meal.dayIndex),
    prepTime: `${meal.prepTimeMinutes} min`,
    tags: [meal.mealType === "lunch" ? tr("Lunch") : tr("Dinner")],
    imageUrl: meal.imageUrl,
  }));

  if (isLoading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#34C759" />
      </View>
    );
  }

  if (!plan || !todayMeal) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>{tr("Plano não encontrado")}</Text>
      </View>
    );
  }

  return (
    <WeekPlanView
      dateRange={`${format(plan.startDate, "MMM dd")} - ${format(plan.endDate, "MMM dd")}`}
      todayMeal={{
        id: todayMeal.id,
        title: todayMeal.title,
        description: todayMeal.summary || tr("Receita gerada com base na sua lista"),
        prepTime: `${todayMeal.prepTimeMinutes} min`,
        mealType: todayMeal.mealType,
        imageUrl: todayMeal.imageUrl,
      }}
      upcomingMeals={upcomingMeals}
      onRefresh={refresh}
      onMealPress={(mealId) => router.push(`/(app)/recipe/${mealId}`)}
      onStartCooking={() => router.push(`/(app)/recipe/${todayMeal.id}`)}
    />
  );
}

function dayLabel(dayIndex: number): string {
  const labels = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  return labels[dayIndex] ?? "DAY";
}

function getOrderedMeals<T extends { id: string }>(
  meals: T[],
  nextMealId?: string,
): T[] {
  if (!nextMealId) return meals;

  const nextIndex = meals.findIndex((meal) => meal.id === nextMealId);
  if (nextIndex <= 0) return meals;

  return [...meals.slice(nextIndex), ...meals.slice(0, nextIndex)];
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: "#FAFAF9",
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
});
