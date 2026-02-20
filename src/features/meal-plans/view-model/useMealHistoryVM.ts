import { useSession } from "@/core/hooks/useSession";
import { useCallback, useEffect, useState } from "react";
import {
  MealHistoryItem,
  MealPlansRepository,
} from "../data/MealPlansRepository";

export function useMealHistoryVM() {
  const { session } = useSession();
  const [meals, setMeals] = useState<MealHistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const userId = session?.user?.id;

  const loadHistory = useCallback(async () => {
    if (!userId) {
      setMeals([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const repo = new MealPlansRepository();
      const data = await repo.getMealHistory(userId);
      setMeals(data);
    } catch {
      setError("Erro ao carregar histórico de refeições");
      setMeals([]);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  return {
    meals,
    isLoading,
    error,
    refresh: loadHistory,
  };
}
