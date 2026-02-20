import { MealHistoryView } from '@/src/features/meal-plans/view/MealHistoryView';
import { useMealHistoryVM } from '@/src/features/meal-plans/view-model/useMealHistoryVM';
import { router } from 'expo-router';
import React, { useCallback } from 'react';

export default function MealHistoryScreen() {
  const { meals, isLoading, error } = useMealHistoryVM();

  const handleMealPress = useCallback((mealId: string) => {
    router.push(`/(app)/recipe/${mealId}`);
  }, []);

  return (
    <MealHistoryView
      meals={meals}
      isLoading={isLoading}
      error={error}
      onMealPress={handleMealPress}
    />
  );
}
