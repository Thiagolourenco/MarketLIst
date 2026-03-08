/**
 * Gera plano semanal via Google Gemini.
 * Configure EXPO_PUBLIC_GOOGLE_GEMINI_KEY no .env.
 */
import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_GEMINI_KEY ?? "";

export type AiMeal = {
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

function safeJsonParse(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

export function validateMeals(meals: unknown): AiMeal[] {
  if (!Array.isArray(meals)) return [];
  return meals
    .filter(
      (m): m is Record<string, unknown> => m != null && typeof m === "object",
    )
    .map((m) => ({
      dayIndex: Number.isInteger(m.dayIndex) ? (m.dayIndex as number) : 0,
      mealType: (m.mealType === "dinner"
        ? "dinner"
        : "lunch") as AiMeal["mealType"],
      title: String(m.title ?? "Untitled Meal"),
      summary: m.summary ? String(m.summary) : "",
      prepTimeMinutes: Number.isFinite(m.prepTimeMinutes)
        ? Number(m.prepTimeMinutes)
        : 30,
      imagePrompt: String(m.imagePrompt ?? ""),
      aiTip: m.aiTip ? String(m.aiTip) : "",
      ingredients: Array.isArray(m.ingredients)
        ? (m.ingredients as Record<string, unknown>[]).map((i) => ({
            name: String(i?.name ?? ""),
            quantity: i?.quantity ? String(i.quantity) : "",
            unit: i?.unit ? String(i.unit) : "",
            isFromList: Boolean(i?.isFromList),
          }))
        : [],
      steps: Array.isArray(m.steps)
        ? (m.steps as Record<string, unknown>[]).map((s, idx) => ({
            stepNumber: Number.isInteger(s?.stepNumber)
              ? Number(s.stepNumber)
              : idx + 1,
            title: s?.title ? String(s.title) : "",
            description: String(s?.description ?? ""),
            estimatedMinutes: Number.isFinite(s?.estimatedMinutes)
              ? Number(s.estimatedMinutes)
              : undefined,
          }))
        : [],
    }))
    .filter((meal) => meal.title.trim().length > 0)
    .filter((meal) => meal.dayIndex >= 0 && meal.dayIndex <= 6);
}

export async function callGeminiForMealPlan(
  listName: string,
  groceryText: string,
  dietaryPreferences: string[] = [],
): Promise<{ startDate: string; endDate: string; meals: AiMeal[] }> {
  if (!GEMINI_API_KEY || GEMINI_API_KEY.trim() === "") {
    throw new Error("Configure EXPO_PUBLIC_GOOGLE_GEMINI_KEY no .env");
  }

  const preferencesBlock =
    dietaryPreferences.length > 0
      ? `
PREFERÊNCIAS ALIMENTARES DO USUÁRIO (obrigatório respeitar em todos os pratos):
${dietaryPreferences.map((p) => `- ${p}`).join("\n")}
Exemplos: se "Vegetariano" → nenhuma carne; se "Low Carb" → poucos carboidratos; se "Sem glúten" → sem trigo/cevada. Adapte as receitas a essas preferências mantendo o uso dos itens da lista.`
      : "";

  const prompt = `
Você é um chef que cria plano semanal de refeições em português do Brasil.

REGRA PRINCIPAL: A lista de compras da semana DEFINE os pratos da semana. Use prioritariamente os itens da lista nos pratos; os pratos devem ser baseados nesses ingredientes.
${preferencesBlock}

Contexto:
- Lista de compras: "${listName}"
- Itens da lista (use estes para definir as receitas):
${groceryText || "- (lista vazia)"}

Regras obrigatórias:
- Gerar 7 dias (dayIndex 0..6), com 2 refeições por dia: lunch e dinner.
- Os pratos devem usar os itens da lista acima; pode repetir receitas e sugerir poucos ingredientes extras.
- Responda SOMENTE JSON válido, sem markdown, sem texto antes ou depois.
- Cada refeição: title, summary, prepTimeMinutes, imagePrompt, aiTip, ingredients[], steps[].
- imagePrompt deve ser mais elaborado (1-2 frases), descrevendo prato final, iluminação, enquadramento e estilo food photography realista.
- ingredients[]: name, quantity, unit, isFromList.
- steps[]: stepNumber, title, description, estimatedMinutes.
- Seja conciso em steps e summary para caber no limite de resposta.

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

  console.log("prompt", prompt);
  const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });

  const response = await ai.models.generateContent({
    model: "gemini-2.0-flash",
    contents: prompt,
    config: {
      temperature: 0.7,
      maxOutputTokens: 16384,
    },
  });
  console.log("[callGeminiForMealPlan] response summary", {
    hasText: typeof (response as { text?: string }).text === "string",
    textSize: (response as { text?: string }).text?.length ?? 0,
    candidatesCount: (
      response as { candidates?: unknown[] }
    )?.candidates?.length ?? 0,
    usage: (response as { usageMetadata?: unknown })?.usageMetadata ?? null,
  });

  const raw =
    typeof (response as { text?: string }).text === "string"
      ? (response as { text: string }).text
      : ((
          response as {
            candidates?: { content?: { parts?: { text?: string }[] } }[];
          }
        )?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text)
          .join("") ?? "");

  console.log("raw", raw);
  const content = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  if (!content) {
    throw new Error("Gemini retornou resposta vazia");
  }

  const parsed = safeJsonParse(content) as {
    startDate?: string;
    endDate?: string;
    meals?: unknown;
  } | null;

  if (!parsed) throw new Error("Resposta da IA não é JSON válido");

  const meals = validateMeals(parsed.meals);
  if (meals.length === 0) throw new Error("IA retornou nenhuma refeição");
  console.log("[callGeminiForMealPlan] parsed", {
    mealsCount: meals.length,
    firstMeal: meals[0]?.title ?? null,
    firstImagePrompt: meals[0]?.imagePrompt?.slice(0, 80) ?? null,
  });

  const now = new Date();
  const startDate = parsed.startDate || now.toISOString().slice(0, 10);
  const endDate =
    parsed.endDate ||
    new Date(now.getTime() + 6 * 24 * 60 * 60 * 1000)
      .toISOString()
      .slice(0, 10);

  return { startDate, endDate, meals };
}

const MEAL_IMAGES_BUCKET = "meal-images";

/**
 * Gera uma imagem a partir do imagePrompt (Imagen). Retorna base64 ou null se falhar.
 * Opcional: requer modelo Imagen no projeto Google Cloud.
 */
export async function generateImageForPrompt(
  imagePrompt: string,
): Promise<string | null> {
  if (!GEMINI_API_KEY?.trim() || !imagePrompt?.trim()) {
    console.log("[generateImageForPrompt] skip: no key or prompt");
    return null;
  }
  try {
    const imageRunId = `img-${Date.now()}`;
    const finalPrompt = [
      "Foto gastronômica realista do prato pronto, bem apetitoso, iluminação natural suave.",
      "Enquadramento 3/4, foco no alimento, fundo de cozinha discreto, alta nitidez, sem texto, sem watermark.",
      `Descrição do prato: ${imagePrompt}`,
    ].join(" ");
    console.log("[generateImageForPrompt] start", {
      imageRunId,
      model: "imagen-4.0-generate-001",
      promptSize: imagePrompt.length,
      promptPreview: imagePrompt.slice(0, 80),
      finalPromptPreview: finalPrompt.slice(0, 140),
    });
    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const res = await ai.models.generateImages({
      model: "imagen-4.0-generate-001",
      prompt: finalPrompt,
      config: { numberOfImages: 1, aspectRatio: "4:3" },
    });
    console.log("[generateImageForPrompt] raw response", {
      imageRunId,
      generatedImagesCount: (
        res as { generatedImages?: unknown[] }
      )?.generatedImages?.length ?? 0,
      keys: Object.keys((res ?? {}) as Record<string, unknown>),
    });
    const img = (
      res as { generatedImages?: { image?: { imageBytes?: string } }[] }
    )?.generatedImages?.[0]?.image?.imageBytes;
    const ok = !!img;
    console.log("[generateImageForPrompt] result", {
      imageRunId,
      ok,
      base64Size: img?.length ?? 0,
    });
    return img ?? null;
  } catch (err) {
    console.log("[generateImageForPrompt] error", {
      err,
      message: err instanceof Error ? err.message : String(err),
    });
    return null;
  }
}

export function buildImageDataUri(imageBase64: string): string {
  return `data:image/png;base64,${imageBase64}`;
}

/**
 * Converte base64 em Uint8Array para upload no Storage.
 */
function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

/**
 * Faz upload da imagem (base64) no Supabase Storage e retorna a URL pública, ou null.
 * Crie o bucket "meal-images" no Dashboard do Supabase (público) se ainda não existir.
 */
export async function uploadMealImage(
  mealId: string,
  imageBase64: string | null,
  supabaseClient: {
    storage: {
      from: (b: string) => {
        upload: (
          p: string,
          body: Uint8Array,
          o?: object,
        ) => Promise<{ data?: unknown; error: unknown }>;
        getPublicUrl: (p: string) => { data: { publicUrl: string } };
      };
    };
  },
): Promise<string | null> {
  if (!imageBase64) {
    console.log("[uploadMealImage] skip: no base64");
    return null;
  }
  try {
    const path = `${mealId}.png`;
    console.log("[uploadMealImage] upload:", path, "bucket:", MEAL_IMAGES_BUCKET);
    const body = base64ToUint8Array(imageBase64);
    const { data: uploadData, error } = await supabaseClient.storage
      .from(MEAL_IMAGES_BUCKET)
      .upload(path, body, {
        contentType: "image/png",
        upsert: true,
      });
    console.log("[uploadMealImage] upload response", {
      path,
      uploadData,
      hasError: !!error,
    });
    if (error) {
      console.log("[uploadMealImage] erro upload:", error);
      return null;
    }
    const { data } = supabaseClient.storage
      .from(MEAL_IMAGES_BUCKET)
      .getPublicUrl(path);
    console.log("[uploadMealImage] ok, url:", data.publicUrl);
    return data.publicUrl;
  } catch (err) {
    console.log("[uploadMealImage] exceção:", err);
    return null;
  }
}
