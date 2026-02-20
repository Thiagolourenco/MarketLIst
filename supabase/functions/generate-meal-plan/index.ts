import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const OPENAI_API_KEY =
  Deno.env.get("OPENAI_API_KEY") ?? "PUT_TEMP_OPENAI_KEY_HERE";

type AiMeal = {
  dayIndex: number;
  mealType: "lunch" | "dinner";
  title: string;
  summary?: string;
  prepTimeMinutes: number;
  imagePrompt: string;
  aiTip?: string;
  ingredients: {
    name: string;
    quantity?: string;
    unit?: string;
    isFromList?: boolean;
  }[];
  steps: {
    stepNumber: number;
    title?: string;
    description: string;
    estimatedMinutes?: number;
  }[];
};

function safeJsonParse(input: string): any | null {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function validateMeals(meals: unknown): AiMeal[] {
  if (!Array.isArray(meals)) return [];
  return meals
    .filter((m) => m && typeof m === "object")
    .map((m: any) => ({
      dayIndex: Number.isInteger(m.dayIndex) ? m.dayIndex : 0,
      mealType: m.mealType === "dinner" ? "dinner" : "lunch",
      title: String(m.title ?? "Untitled Meal"),
      summary: m.summary ? String(m.summary) : "",
      prepTimeMinutes: Number.isFinite(m.prepTimeMinutes)
        ? Number(m.prepTimeMinutes)
        : 30,
      imagePrompt: String(m.imagePrompt ?? ""),
      aiTip: m.aiTip ? String(m.aiTip) : "",
      ingredients: Array.isArray(m.ingredients)
        ? m.ingredients.map((i: any) => ({
            name: String(i?.name ?? ""),
            quantity: i?.quantity ? String(i.quantity) : "",
            unit: i?.unit ? String(i.unit) : "",
            isFromList: Boolean(i?.isFromList),
          }))
        : [],
      steps: Array.isArray(m.steps)
        ? m.steps.map((s: any, idx: number) => ({
            stepNumber: Number.isInteger(s?.stepNumber)
              ? Number(s.stepNumber)
              : idx + 1,
            title: s?.title ? String(s.title) : "",
            description: String(s?.description ?? ""),
            estimatedMinutes: Number.isFinite(s?.estimatedMinutes)
              ? Number(s.estimatedMinutes)
              : null,
          }))
        : [],
    }))
    .filter((meal) => meal.title.trim().length > 0)
    .filter((meal) => meal.dayIndex >= 0 && meal.dayIndex <= 6);
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    if (OPENAI_API_KEY === "PUT_TEMP_OPENAI_KEY_HERE") {
      return new Response(
        JSON.stringify({
          error:
            "OpenAI key not configured. Set OPENAI_API_KEY secret or temporary constant.",
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(JSON.stringify({ error: "Missing auth token" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const body = await req.json();
    const listId = String(body?.listId ?? "");
    if (!listId) {
      return new Response(JSON.stringify({ error: "listId is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      { global: { headers: { Authorization: authHeader } } },
    );

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: listData, error: listError } = await supabase
      .from("grocery_lists")
      .select("id, name")
      .eq("id", listId)
      .single();

    if (listError || !listData) {
      return new Response(JSON.stringify({ error: "List not found" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { data: items, error: itemsError } = await supabase
      .from("grocery_items")
      .select("name, quantity, unit, checked")
      .eq("list_id", listId)
      .order("sort_order", { ascending: true });

    if (itemsError) throw itemsError;

    const groceryText = (items ?? [])
      .map((i) => {
        const qty = i.quantity ?? "";
        const unit = i.unit ?? "";
        const checked = i.checked ? "checked" : "unchecked";
        return `- ${i.name} (${qty} ${unit}) [${checked}]`;
      })
      .join("\n");

    const prompt = `
Você é um chef que cria plano semanal de refeições em português do Brasil.
Contexto:
- Lista de compras: "${listData.name}"
- Itens da lista:
${groceryText || "- (lista vazia)"}

Regras obrigatórias:
- Gerar 7 dias (dayIndex 0..6), com 2 refeições por dia: lunch e dinner.
- Repetição de receitas é permitida.
- Pode sugerir ingredientes fora da lista.
- Responda SOMENTE JSON válido, sem markdown.
- Cada refeição precisa ter:
  title, summary, prepTimeMinutes, imagePrompt, aiTip, ingredients[], steps[].
- ingredients[]: name, quantity, unit, isFromList.
- steps[]: stepNumber, title, description, estimatedMinutes.

Formato de saída obrigatório:
{
  "startDate": "YYYY-MM-DD",
  "endDate": "YYYY-MM-DD",
  "meals": [
    {
      "dayIndex": 0,
      "mealType": "lunch",
      "title": "...",
      "summary": "...",
      "prepTimeMinutes": 30,
      "imagePrompt": "...",
      "aiTip": "...",
      "ingredients": [
        { "name": "...", "quantity": "...", "unit": "...", "isFromList": true }
      ],
      "steps": [
        { "stepNumber": 1, "title": "...", "description": "...", "estimatedMinutes": 10 }
      ]
    }
  ]
}`.trim();

    const openAiResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        response_format: { type: "json_object" },
        temperature: 0.7,
        max_tokens: 1200,
        messages: [
          { role: "system", content: "Você gera apenas JSON válido." },
          { role: "user", content: prompt },
        ],
      }),
    });

    if (!openAiResponse.ok) {
      const errText = await openAiResponse.text();
      throw new Error(`OpenAI error: ${errText}`);
    }

    const openAiJson = await openAiResponse.json();
    const content = openAiJson?.choices?.[0]?.message?.content ?? "";
    const parsed = safeJsonParse(content);
    if (!parsed) {
      throw new Error("AI returned invalid JSON");
    }

    const meals = validateMeals(parsed.meals);
    if (meals.length === 0) {
      throw new Error("AI returned empty meals");
    }

    const now = new Date();
    const startDate = parsed.startDate || now.toISOString().slice(0, 10);
    const endDate =
      parsed.endDate ||
      new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

    const { data: planRow, error: planError } = await supabase
      .from("week_plans")
      .insert({
        user_id: userData.user.id,
        source_list_id: listId,
        start_date: startDate,
        end_date: endDate,
        status: "generated",
      })
      .select("id")
      .single();

    if (planError || !planRow) throw planError ?? new Error("Plan insert failed");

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

      if (mealError || !mealRow) throw mealError ?? new Error("Meal insert failed");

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
          estimated_minutes: step.estimatedMinutes || null,
        }));
        const { error: stepsError } = await supabase
          .from("meal_steps")
          .insert(stepRows);
        if (stepsError) throw stepsError;
      }
    }

    return new Response(JSON.stringify({ weekPlanId: planRow.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});
