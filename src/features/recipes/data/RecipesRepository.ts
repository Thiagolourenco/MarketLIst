import { supabase } from "@/core/lib/supabase";
import { Recipe } from "../domain/recipe.entity";

export class RecipesRepository {
  async getById(id: string): Promise<Recipe> {
    const { data, error } = await supabase
      .from("plan_meals")
      .select(
        `
        *,
        meal_ingredients (*),
        meal_steps (*)
      `,
      )
      .eq("id", id)
      .single();

    if (error) throw error;
    return {
      id: data.id,
      planId: data.plan_id,
      sortOrder: data.sort_order ?? undefined,
      name: data.title,
      description: data.summary ?? "",
      instructions: (data.meal_steps ?? [])
        .sort((a: any, b: any) => a.step_number - b.step_number)
        .map((step: any) => step.description),
      ingredients: (data.meal_ingredients ?? [])
        .sort((a: any, b: any) => a.sort_order - b.sort_order)
        .map((item: any) => ({
          name: item.name,
          quantity: item.quantity ? Number(item.quantity) : undefined,
          unit: item.unit ?? undefined,
        })),
      prepTime: data.prep_time_minutes ?? 30,
      mealType: data.meal_type,
      imagePrompt: data.image_prompt ?? "",
      aiTip: data.ai_tip ?? "",
      imageUrl: data.image_url ?? undefined,
      createdAt: new Date(data.created_at),
      updatedAt: new Date(data.updated_at),
    };
  }

  async getAll(): Promise<Recipe[]> {
    const { data, error } = await supabase
      .from("plan_meals")
      .select("id, plan_id, sort_order, title, summary, prep_time_minutes, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return (data ?? []).map((row) => ({
      id: row.id,
      planId: row.plan_id ?? undefined,
      sortOrder: row.sort_order ?? undefined,
      name: row.title,
      description: row.summary ?? "",
      instructions: [],
      ingredients: [],
      prepTime: row.prep_time_minutes ?? 30,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }
}
