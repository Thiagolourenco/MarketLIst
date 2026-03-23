import { FABButton } from "@/src/core/ui";
import { useI18n } from "@/src/core/i18n";
import { FOOD_PREFERENCES_CATALOG } from "@/src/features/profile/data/foodPreferencesCatalog";
import { usePreferencesVM } from "@/src/features/profile/view-model/usePreferencesVM";
import { useWeekPlanVM } from "@/src/features/meal-plans/view-model/useWeekPlanVM";
import { MealCard, WeeklyPlanCard } from "@/src/shared/components";
import { clearPendingPreferences, getPendingPreferences } from "@/src/core/lib/tokenStorage";
import { formatCreatedAt } from "@/src/shared/utils/format";
import { differenceInCalendarDays } from "date-fns";
import { useFocusEffect } from "@react-navigation/native";
import { router } from "expo-router";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native";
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
  const { tr } = useI18n();
  const { lists, createError, createList, refresh, isLoading: isListsLoading } = useHomeVM();
  const { plan, isLoading: isWeekLoading } = useWeekPlanVM();
  const { preferences, isLoading: isPrefsLoading, addPreference } = usePreferencesVM();
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const [isBannerDismissed, setIsBannerDismissed] = useState(false);
  const isLoading = isListsLoading || isWeekLoading;

  const showPreferencesBanner =
    !isPrefsLoading && preferences.length === 0 && !isBannerDismissed;

  // Apply pending preferences saved during onboarding
  useEffect(() => {
    async function applyPendingPreferences() {
      const pendingIds = await getPendingPreferences();
      if (!pendingIds || pendingIds.length === 0) return;
      await clearPendingPreferences();
      for (const id of pendingIds) {
        const option = FOOD_PREFERENCES_CATALOG.find((p) => p.id === id);
        if (option) {
          await addPreference(option);
        }
      }
    }
    applyPendingPreferences();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
              <Text style={styles.cardsLoadingText}>{tr("Carregando informacoes...")}</Text>
            </View>
          ) : todayMeal && plan ? (
            <>
              <MealCard
                title={todayMeal.title}
                footerText={`${todayMeal.prepTimeMinutes} min • ${todayMeal.mealType === "lunch" ? tr("Lunch") : tr("Dinner")}`}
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
                {tr("Ainda nao existe plano semanal gerado.")}
              </Text>
            </View>
          )}
        </View>

        {showPreferencesBanner && (
          <View style={styles.preferencesBanner}>
            <View style={styles.preferencesBannerLeft}>
              <Text style={styles.preferencesBannerEmoji}>🥗</Text>
              <View style={styles.preferencesBannerText}>
                <Text style={styles.preferencesBannerTitle}>
                  {tr("Personalize seus pratos")}
                </Text>
                <Text style={styles.preferencesBannerSubtitle}>
                  {tr("Adicione suas preferências e a IA vai gerar receitas sob medida para você.")}
                </Text>
              </View>
            </View>
            <View style={styles.preferencesBannerActions}>
              <TouchableOpacity
                style={styles.preferencesBannerButton}
                onPress={() => router.push("/(app)/settings/preferences")}
                activeOpacity={0.8}
              >
                <Text style={styles.preferencesBannerButtonText}>{tr("Configurar")}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.preferencesBannerDismiss}
                onPress={() => setIsBannerDismissed(true)}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              >
                <Text style={styles.preferencesBannerDismissText}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}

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
  preferencesBanner: {
    marginHorizontal: 24,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#EAFBF1",
    borderWidth: 1,
    borderColor: "#BBF7D0",
  },
  preferencesBannerLeft: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    marginBottom: 12,
  },
  preferencesBannerEmoji: {
    fontSize: 28,
    lineHeight: 32,
  },
  preferencesBannerText: {
    flex: 1,
  },
  preferencesBannerTitle: {
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 14,
    color: "#065F46",
    marginBottom: 4,
  },
  preferencesBannerSubtitle: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 13,
    lineHeight: 18,
    color: "#047857",
  },
  preferencesBannerActions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  preferencesBannerButton: {
    backgroundColor: "#34C759",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 12,
  },
  preferencesBannerButtonText: {
    fontFamily: "Liberation Sans",
    fontWeight: "600",
    fontSize: 13,
    color: "#FFFFFF",
  },
  preferencesBannerDismiss: {
    padding: 4,
  },
  preferencesBannerDismissText: {
    fontSize: 16,
    color: "#6B7280",
  },
});
