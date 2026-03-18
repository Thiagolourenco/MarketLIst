import { supabase } from "@/core/lib/supabase";
import { PlanMeal } from "../domain/plan-meal.entity";
import { WeekPlan } from "../domain/week-plan.entity";
import {
  buildImageDataUri,
  callGeminiForMealPlan,
  generateImageForPrompt,
  uploadMealImage,
} from "./generateMealPlan";
import { ListsRepository } from "@/src/features/lists/data/ListsRepository";

export interface MealHistoryItem {
  id: string;
  planId: string;
  title: string;
  prepTimeMinutes: number;
  mealType: "lunch" | "dinner";
  imageUrl: string | null;
  isCompleted: boolean;
  completedAt: Date | null;
  createdAt: Date;
  weekLabel: string;
  dayLabel: string;
}

function formatDateRange(start: Date, end: Date): string {
  const fmt = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  return `${fmt(start)} - ${fmt(end)}`;
}

export class MealPlansRepository {
  async markMealCompleted(mealId: string): Promise<void> {
    const { error } = await supabase
      .from("plan_meals")
      .update({
        is_completed: true,
        completed_at: new Date().toISOString(),
      })
      .eq("id", mealId);

    if (error) throw error;
  }

  async generateFromList(
    listId: string,
    userId: string,
  ): Promise<{ weekPlanId: string }> {
    const runId = `meal-gen-${Date.now()}`;
    console.log("[MealPlansRepo.generateFromList] start", {
      runId,
      listId,
      userId,
    });

    const listsRepo = new ListsRepository();
    const details = await listsRepo.getListDetails(listId);

    const groceryText = details.categories
      .flatMap((cat) =>
        cat.items.map(
          (i) =>
            `- ${i.name} (${i.quantityLabel}) [${i.checked ? "checked" : "unchecked"}]`,
        ),
      )
      .join("\n");

    const { data: profile } = await supabase
      .from("user_profiles")
      .select("preferences")
      .eq("id", userId)
      .maybeSingle();
    const prefs = (profile?.preferences ?? {}) as Record<string, unknown>;
    const dietaryTags = Array.isArray(prefs.dietary_tags) ? prefs.dietary_tags : [];
    const dietaryLabels = dietaryTags
      .filter(
        (t): t is { label?: string } =>
          t != null && typeof t === "object" && "label" in t,
      )
      .map((t) => String(t.label ?? "").trim())
      .filter(Boolean);

    const { startDate, endDate, meals } = await callGeminiForMealPlan(
      details.name,
      groceryText,
      dietaryLabels,
    );
    const missingImagePrompt = meals.filter((m) => !m.imagePrompt?.trim()).length;
    console.log("[MealPlansRepo.generateFromList] AI response", {
      runId,
      mealsCount: meals.length,
      missingImagePrompt,
      startDate,
      endDate,
    });

    let planRow: { id: string } | null = null;

    try {
      const planResult = await supabase
        .from("week_plans")
        .insert({
          user_id: userId,
          source_list_id: listId,
          start_date: startDate,
          end_date: endDate,
          status: "generated",
        })
        .select("id")
        .single();

      if (planResult.error || !planResult.data) {
        throw planResult.error ?? new Error("Erro ao salvar plano");
      }
      planRow = planResult.data;

    for (let idx = 0; idx < meals.length; idx++) {
      const meal = meals[idx];
      const { data: mealRow, error: mealError } = await supabase
        .from("plan_meals")
        .insert({
          plan_id: planRow.id,
          day_index: meal.dayIndex,
          meal_type: meal.mealType,
          title: meal.title,
          summary: meal.summary,
          prep_time_minutes: meal.prepTimeMinutes,
          image_prompt: meal.imagePrompt,
          ai_tip: meal.aiTip,
          sort_order: idx,
        })
        .select("id")
        .single();

      if (mealError || !mealRow) throw mealError ?? new Error("Erro ao salvar refeição");
      console.log("[MealPlansRepo.meal] inserted", {
        runId,
        idx,
        mealId: mealRow.id,
        title: meal.title,
        hasImagePrompt: !!meal.imagePrompt?.trim(),
        imagePromptPreview: meal.imagePrompt?.slice(0, 80) ?? "",
      });

      if (meal.imagePrompt?.trim()) {
        try {
          console.log("[MealPlansRepo.image] start", {
            runId,
            weekPlanId: planRow.id,
            idx,
            mealId: mealRow.id,
            title: meal.title,
            imagePromptSize: meal.imagePrompt.length,
          });
          const imageBase64 = await generateImageForPrompt(meal.imagePrompt);
          console.log("[MealPlansRepo.image] base64", {
            runId,
            weekPlanId: planRow.id,
            idx,
            mealId: mealRow.id,
            hasBase64: !!imageBase64,
            size: imageBase64?.length ?? 0,
          });
          const imageUrl = await uploadMealImage(mealRow.id, imageBase64, supabase);
          const fallbackDataUri = imageBase64 ? buildImageDataUri(imageBase64) : null;
          const finalImageUrl = imageUrl ?? fallbackDataUri;
          console.log("[MealPlansRepo.image] upload result", {
            runId,
            weekPlanId: planRow.id,
            idx,
            mealId: mealRow.id,
            imageUrl: imageUrl ?? null,
            usedFallbackDataUri: !imageUrl && !!fallbackDataUri,
          });
          if (finalImageUrl) {
            const { error: updateErr } = await supabase
              .from("plan_meals")
              .update({ image_url: finalImageUrl })
              .eq("id", mealRow.id);
            if (updateErr) {
              console.log("[MealPlansRepo.image] update error", {
                runId,
                weekPlanId: planRow.id,
                idx,
                mealId: mealRow.id,
                updateErr,
              });
            } else {
              console.log("[MealPlansRepo.image] saved", {
                runId,
                weekPlanId: planRow.id,
                idx,
                mealId: mealRow.id,
                title: meal.title,
                usedFallbackDataUri: !imageUrl && !!fallbackDataUri,
              });
            }
          } else {
            console.log("[MealPlansRepo.image] not saved (imageUrl null)", {
              runId,
              weekPlanId: planRow.id,
              idx,
              mealId: mealRow.id,
              title: meal.title,
            });
          }
        } catch (err) {
          console.log("[MealPlansRepo.image] exception", {
            runId,
            weekPlanId: planRow.id,
            idx,
            mealId: mealRow.id,
            err,
          });
          // Ignora falha de geração/upload de imagem; image_url fica null
        }
      } else {
        console.log("[MealPlansRepo.image] skipped: empty imagePrompt", {
          runId,
          weekPlanId: planRow.id,
          idx,
          mealId: mealRow.id,
          title: meal.title,
        });
      }

      if (meal.ingredients.length > 0) {
        const ingredientRows = meal.ingredients.map((ingredient, i) => ({
          meal_id: mealRow.id,
          name: ingredient.name,
          quantity: ingredient.quantity || null,
          unit: ingredient.unit || null,
          is_from_list: ingredient.isFromList ?? false,
          sort_order: i,
        }));
        const { error: ingredientError } = await supabase
          .from("meal_ingredients")
          .insert(ingredientRows);
        if (ingredientError) throw ingredientError;
      }

      if (meal.steps.length > 0) {
        const stepRows = meal.steps.map((step, i) => ({
          meal_id: mealRow.id,
          step_number: step.stepNumber || i + 1,
          title: step.title || null,
          description: step.description,
          estimated_minutes: step.estimatedMinutes ?? null,
        }));
        const { error: stepsError } = await supabase
          .from("meal_steps")
          .insert(stepRows);
        if (stepsError) throw stepsError;
      }
    }

    const { data: persistedMeals, error: persistedMealsError } = await supabase
      .from("plan_meals")
      .select("id,image_url")
      .eq("plan_id", planRow.id);
    if (persistedMealsError) {
      console.log("[MealPlansRepo.generateFromList] persisted check error", {
        runId,
        weekPlanId: planRow.id,
        persistedMealsError,
      });
    } else {
      const rows = persistedMeals ?? [];
      const withImage = rows.filter((r: { image_url?: string | null }) =>
        Boolean(r.image_url),
      );
      const withBase64 = withImage.filter((r: { image_url?: string | null }) =>
        String(r.image_url).startsWith("data:image/"),
      );
      console.log("[MealPlansRepo.generateFromList] persisted summary", {
        runId,
        weekPlanId: planRow.id,
        mealsTotal: rows.length,
        mealsWithImage: withImage.length,
        mealsWithStorageUrl: withImage.length - withBase64.length,
        mealsWithBase64: withBase64.length,
      });
    }

    console.log("[MealPlansRepo.generateFromList] done", {
      runId,
      weekPlanId: planRow.id,
    });
    return { weekPlanId: planRow.id };
    } catch (err) {
      if (planRow?.id) {
        console.log("[MealPlansRepo.generateFromList] rollback", { runId, weekPlanId: planRow.id });
        await supabase.from("plan_meals").delete().eq("plan_id", planRow.id);
        await supabase.from("week_plans").delete().eq("id", planRow.id);
      }
      throw err;
    }
  }

  async getById(id: string): Promise<WeekPlan> {
    const { data, error } = await supabase
      .from("week_plans")
      .select(
        `
        *,
        plan_meals (
          *,
          meal_ingredients (*),
          meal_steps (*)
        )
      `,
      )
      .eq("id", id)
      .single();

    if (error) throw error;
    const plan = mapToWeekPlan(data);
    if (__DEV__) {
      const mealsWithImg = plan.meals.filter((m) => m.imageUrl);
      console.log("[MealPlansRepo.getById] meals:", plan.meals.length, "com imageUrl:", mealsWithImg.length, mealsWithImg.map((m) => ({ title: m.title, url: m.imageUrl?.slice(0, 60) })));
    }
    return plan;
  }

  async getMealHistory(userId: string, limit = 50): Promise<MealHistoryItem[]> {
    const { data: plans, error } = await supabase
      .from("week_plans")
      .select(
        `
        id,
        start_date,
        end_date,
        created_at,
        plan_meals (
          id,
          day_index,
          sort_order,
          title,
          prep_time_minutes,
          meal_type,
          image_url,
          created_at,
          is_completed,
          completed_at
        )
      `,
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(10);

    if (error) throw error;
    if (!plans || plans.length === 0) return [];

    const items: MealHistoryItem[] = [];
    const dayLabels = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];

    for (const plan of plans) {
      const meals = (plan.plan_meals ?? []).sort(
        (a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
      );
      const startDate = new Date(plan.start_date);
      const endDate = new Date(plan.end_date);
      const weekLabel = `${formatDateRange(startDate, endDate)}`;

      for (const m of meals) {
        if (!m.is_completed) continue;

        const dayIndex = m.day_index ?? 0;
        const completedAt = m.completed_at ? new Date(m.completed_at) : null;

        items.push({
          id: m.id,
          planId: plan.id,
          title: m.title ?? "",
          prepTimeMinutes: m.prep_time_minutes ?? 30,
          mealType: m.meal_type ?? "lunch",
          imageUrl: m.image_url ?? null,
          isCompleted: true,
          completedAt,
          createdAt: new Date(m.created_at ?? plan.created_at),
          weekLabel,
          dayLabel: dayLabels[dayIndex] ?? "Day",
        });
      }
    }

    items.sort((a, b) => {
      const timeA = a.completedAt?.getTime() ?? a.createdAt.getTime();
      const timeB = b.completedAt?.getTime() ?? b.createdAt.getTime();
      return timeB - timeA;
    });
    return items.slice(0, limit);
  }

  async getLatest(): Promise<WeekPlan | null> {
    const { data, error } = await supabase
      .from("week_plans")
      .select(
        `
        *,
        plan_meals (
          *,
          meal_ingredients (*),
          meal_steps (*)
        )
      `,
      )
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) throw error;
    if (!data) return null;
    const plan = mapToWeekPlan(data);
    if (__DEV__) {
      const mealsWithImg = plan.meals.filter((m) => m.imageUrl);
      console.log("[MealPlansRepo.getLatest] meals:", plan.meals.length, "com imageUrl:", mealsWithImg.length, mealsWithImg.map((m) => ({ title: m.title, url: m.imageUrl?.slice(0, 60) })));
    }
    return plan;
  }
}

function mapToPlanMeal(row: any): PlanMeal {
  return {
    id: row.id,
    planId: row.plan_id,
    dayIndex: row.day_index,
    mealType: row.meal_type,
    isCompleted: Boolean(row.is_completed),
    completedAt: row.completed_at ? new Date(row.completed_at) : undefined,
    title: row.title,
    summary: row.summary ?? "",
    prepTimeMinutes: row.prep_time_minutes ?? 30,
    imagePrompt: row.image_prompt ?? "",
    imageUrl: row.image_url ?? "",
    aiTip: row.ai_tip ?? "",
    ingredients: (row.meal_ingredients ?? [])
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((ing: any) => ({
        id: ing.id,
        mealId: ing.meal_id,
        name: ing.name,
        quantity: ing.quantity ?? "",
        unit: ing.unit ?? "",
        isFromList: ing.is_from_list ?? false,
        sortOrder: ing.sort_order ?? 0,
      })),
    steps: (row.meal_steps ?? [])
      .sort((a: any, b: any) => a.step_number - b.step_number)
      .map((step: any) => ({
        id: step.id,
        mealId: step.meal_id,
        stepNumber: step.step_number,
        title: step.title ?? "",
        description: step.description ?? "",
        estimatedMinutes: step.estimated_minutes ?? undefined,
      })),
    createdAt: new Date(row.created_at),
  };
}

function mapToWeekPlan(row: any): WeekPlan {
  return {
    id: row.id,
    userId: row.user_id,
    sourceListId: row.source_list_id ?? null,
    startDate: new Date(row.start_date),
    endDate: new Date(row.end_date),
    status: row.status,
    meals: (row.plan_meals ?? [])
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map(mapToPlanMeal),
    createdAt: new Date(row.created_at),
    updatedAt: new Date(row.updated_at),
  };
}
