import { useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef } from "react";
import { GeneratePlanView } from "@/src/features/meal-plans/view/GeneratePlanView";
import { useGeneratePlanVM } from "@/src/features/meal-plans/view-model/useGeneratePlanVM";

export default function GeneratePlanScreen() {
  const listId = useLocalSearchParams<{ listId: string }>().listId as string | undefined;
  const router = useRouter();
  const { generatePlan, isLoading, error } = useGeneratePlanVM();
  const hasRun = useRef(false);

  useEffect(() => {
    if (!listId || hasRun.current) return;
    hasRun.current = true;
    const run = async () => {
      console.log("[GeneratePlanScreen] auto-run start", { listId });
      const weekPlanId = await generatePlan(listId);
      console.log("[GeneratePlanScreen] auto-run result", { weekPlanId });
      if (weekPlanId) {
        console.log("[GeneratePlanScreen] navigating", {
          target: `/(app)/week/${weekPlanId}`,
        });
        router.replace(`/(app)/week/${weekPlanId}` as const);
      }
    };
    run();
    // Executa apenas quando listId está disponível; generatePlan/router via closure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listId]);

  const onRetry = useCallback(async () => {
    if (!listId) return;
    console.log("[GeneratePlanScreen] retry start", { listId });
    const weekPlanId = await generatePlan(listId);
    console.log("[GeneratePlanScreen] retry result", { weekPlanId });
    if (weekPlanId) {
      console.log("[GeneratePlanScreen] navigating", {
        target: `/(app)/week/${weekPlanId}`,
      });
      router.replace(`/(app)/week/${weekPlanId}` as const);
    }
  }, [listId, generatePlan, router]);

  const onClose = useCallback(() => router.back(), [router]);

  return (
    <GeneratePlanView
      isLoading={isLoading}
      error={error}
      onRetry={onRetry}
      onClose={onClose}
    />
  );
}
