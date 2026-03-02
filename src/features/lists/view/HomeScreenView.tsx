import { FABButton } from "@/src/core/ui";
import { useWeekPlanVM } from "@/src/features/meal-plans/view-model/useWeekPlanVM";
import { MealCard, WeeklyPlanCard } from "@/src/shared/components";
import { formatCreatedAt } from "@/src/shared/utils/format";
import { differenceInCalendarDays } from "date-fns";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { CreateCategoryInput } from "../data/ListsRepository";
import { useHomeVM } from "../view-model/useHomeVM";
import { CreateListBottomSheet } from "./components/CreateListBottomSheet";
import { GroceryListsSection } from "./components/GroceryListsSection";
import { HomeHeader } from "./components/HomeHeader";

type CreateListCategory = {
  id: string;
  name: string;
  items: { id: string; name: string; quantity: string }[];
};

export function HomeScreenView() {
  const { lists, createError, createList, refresh, isLoading: isListsLoading } = useHomeVM();
  const { plan, isLoading: isWeekLoading } = useWeekPlanVM();
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const isLoading = isListsLoading || isWeekLoading;

  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh]),
  );

  const todayMeal = plan?.meals?.[0];
  const totalMeals = plan?.meals?.length ?? 7;
  const completedMeals = plan?.meals?.filter((meal) => meal.isCompleted).length ?? 0;
  const currentDay = useMemo(() => {
    if (!plan) return 1;
    if (completedMeals >= totalMeals) return totalMeals;

    const dayDiff = differenceInCalendarDays(new Date(), plan.startDate) + 1;
    const suggestedDayFromProgress = completedMeals + 1;
    return Math.min(Math.max(Math.max(dayDiff, suggestedDayFromProgress), 1), totalMeals);
  }, [plan, completedMeals, totalMeals]);

  const sectionLists = useMemo(
    () =>
      lists.map((l) => ({
        id: l.id,
        title: l.name,
        subtitle: formatCreatedAt(l.createdAt),
        status: (l.status === "done" ? "done" : "active") as "active" | "done",
        progress: l.checkedItems,
        total: l.totalItems,
      })),
    [lists],
  );

  const handleCreateList = useCallback(
    async (
      listName: string,
      categories: CreateListCategory[],
    ): Promise<boolean> => {
      const input: CreateCategoryInput[] = categories.map((c) => ({
        name: c.name,
        items: c.items.map((i) => ({ name: i.name, quantity: i.quantity })),
      }));

      console.log("input", JSON.stringify(input, null, 2));
      const created = await createList(listName, input);
      if (created) setIsBottomSheetVisible(false);
      return !!created;
    },
    [createList],
  );

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <HomeHeader />

        <View style={styles.cardsContainer}>
          {isLoading ? (
            <View style={styles.cardsLoadingContainer}>
              <ActivityIndicator size="small" color="#34C759" />
              <Text style={styles.cardsLoadingText}>Carregando informacoes...</Text>
            </View>
          ) : todayMeal && plan ? (
            <>
              <MealCard
                title={todayMeal.title}
                footerText={`${todayMeal.prepTimeMinutes} min • ${todayMeal.mealType === "lunch" ? "Lunch" : "Dinner"}`}
                imageUrl={todayMeal.imageUrl}
                showTodayBadge={true}
                onPress={() => router.push(`/(app)/recipe/cook/${todayMeal.id}`)}
              />
              <WeeklyPlanCard
                currentDay={currentDay}
                totalDays={totalMeals}
                completedMeals={completedMeals}
                onPress={() => router.push(`/(app)/week/${plan.id}`)}
              />
            </>
          ) : (
            <View style={styles.cardsEmptyContainer}>
              <Text style={styles.cardsEmptyText}>
                Ainda nao existe plano semanal gerado.
              </Text>
            </View>
          )}
        </View>

        <GroceryListsSection
          lists={sectionLists}
          onViewAll={() => router.push("/(app)/list")}
          onListPress={(id) => router.push(`/(app)/list/${id}`)}
        />
      </ScrollView>

      <FABButton
        onPress={() => setIsBottomSheetVisible(true)}
        onCameraPress={() => router.push("/(app)/recipe/from-photo")}
      />

      <CreateListBottomSheet
        visible={isBottomSheetVisible}
        onClose={() => setIsBottomSheetVisible(false)}
        onCreateList={handleCreateList}
        createError={createError}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 100, // Space for BottomTabBar (66px height + 20px padding + margin)
  },
  cardsContainer: {
    flexDirection: "row",
    paddingHorizontal: 24,
    gap: 16,
    marginTop: 16,
  },
  cardsLoadingContainer: {
    width: "100%",
    minHeight: 196,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  cardsLoadingText: {
    color: "#6B7280",
    fontSize: 13,
  },
  cardsEmptyContainer: {
    width: "100%",
    minHeight: 120,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  cardsEmptyText: {
    color: "#6B7280",
    textAlign: "center",
    fontSize: 13,
  },
});
