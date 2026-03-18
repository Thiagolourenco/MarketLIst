import { useSession } from "@/core/hooks/useSession";
import { logPlanGenerated } from "@/src/core/analytics";
import { useCallback, useState } from "react";
import { MealPlansRepository } from "../data/MealPlansRepository";

export function useGeneratePlanVM() {
  const { session } = useSession();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generatePlan = useCallback(
    async (listId: string): Promise<string | null> => {
      const runId = `vm-${Date.now()}`;
      console.log("[useGeneratePlanVM] start", { runId, listId });
      const userId = session?.user?.id;
      if (!userId) {
        console.log("[useGeneratePlanVM] no user", { runId });
        setError("Faça login para gerar o plano.");
        return null;
      }

      setIsLoading(true);
      setError(null);

      try {
        const repository = new MealPlansRepository();
        const result = await repository.generateFromList(listId, userId);
        console.log("[useGeneratePlanVM] success", {
          runId,
          weekPlanId: result.weekPlanId,
        });
        logPlanGenerated(listId);
        return result.weekPlanId;
      } catch (err: unknown) {
        console.log("[useGeneratePlanVM] error", { runId, err });
        setError(err instanceof Error ? err.message : "Erro ao gerar plano");
        return null;
      } finally {
        console.log("[useGeneratePlanVM] done", { runId });
        setIsLoading(false);
      }
    },
    [session?.user?.id],
  );

  return {
    generatePlan,
    isLoading,
    error,
  };
}
