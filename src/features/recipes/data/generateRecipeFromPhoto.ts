import { GoogleGenAI } from "@google/genai";

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GOOGLE_GEMINI_KEY ?? "";

export type PhotoRecipe = {
  title: string;
  summary: string;
  prepTimeMinutes: number;
  aiTip: string;
  ingredients: { name: string; quantity?: string }[];
  steps: { stepNumber: number; description: string }[];
};

function safeJsonParse(input: string): unknown {
  try {
    return JSON.parse(input);
  } catch {
    return null;
  }
}

function normalizeRecipe(raw: unknown): PhotoRecipe | null {
  if (!raw || typeof raw !== "object") return null;
  const value = raw as Record<string, unknown>;

  const ingredients = Array.isArray(value.ingredients)
    ? value.ingredients
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
        .map((item) => ({
          name: String(item.name ?? "").trim(),
          quantity: item.quantity ? String(item.quantity).trim() : undefined,
        }))
        .filter((item) => item.name.length > 0)
    : [];

  const steps = Array.isArray(value.steps)
    ? value.steps
        .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
        .map((item, index) => ({
          stepNumber: Number.isInteger(item.stepNumber) ? Number(item.stepNumber) : index + 1,
          description: String(item.description ?? "").trim(),
        }))
        .filter((item) => item.description.length > 0)
    : [];

  const title = String(value.title ?? "").trim();
  if (!title) return null;

  return {
    title,
    summary: String(value.summary ?? "").trim(),
    prepTimeMinutes: Number.isFinite(value.prepTimeMinutes) ? Number(value.prepTimeMinutes) : 30,
    aiTip: String(value.aiTip ?? "").trim(),
    ingredients,
    steps,
  };
}

export async function callGeminiForPhotoRecipe(
  imageBase64: string,
  mimeType: string,
): Promise<PhotoRecipe> {
  const runId = `photo-recipe-${Date.now()}`;
  if (!GEMINI_API_KEY.trim()) {
    throw new Error("Configure EXPO_PUBLIC_GOOGLE_GEMINI_KEY no .env");
  }

  const prompt = `
Você é um chef especialista em receitas caseiras.
Analise a foto dos alimentos e crie uma receita em português do Brasil.

Regras obrigatórias:
- Use prioritariamente os alimentos visíveis na foto.
- Se faltar ingrediente essencial, cite poucos opcionais em ingredientes.
- Gere apenas 1 receita prática para hoje.
- Responda SOMENTE JSON válido, sem markdown.

Formato obrigatório:
{
  "title": "Nome da receita",
  "summary": "Resumo curto da receita em 1-2 frases",
  "prepTimeMinutes": 30,
  "aiTip": "Dica curta do chef",
  "ingredients": [
    { "name": "Tomate", "quantity": "2 unidades" }
  ],
  "steps": [
    { "stepNumber": 1, "description": "..." }
  ]
}`.trim();

  try {
    console.log("[PhotoRecipe] start", {
      runId,
      mimeType,
      imageBase64Size: imageBase64?.length ?? 0,
    });

    const ai = new GoogleGenAI({ apiKey: GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        { text: prompt },
        {
          inlineData: {
            mimeType,
            data: imageBase64,
          },
        },
      ],
      config: {
        temperature: 0.6,
        maxOutputTokens: 4096,
      },
    });

    const raw =
      typeof (response as { text?: string }).text === "string"
        ? (response as { text: string }).text
        : ((
            response as {
              candidates?: { content?: { parts?: { text?: string }[] } }[];
            }
          )?.candidates?.[0]?.content?.parts
            ?.map((part) => part.text)
            .join("") ?? "");

    console.log("[PhotoRecipe] gemini response", {
      runId,
      rawSize: raw.length,
      rawPreview: raw.slice(0, 300),
    });

    const content = raw
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (!content) {
      throw new Error("Gemini retornou resposta vazia.");
    }

    const parsed = safeJsonParse(content);
    if (!parsed) {
      console.log("[PhotoRecipe] parse failed", {
        runId,
        contentPreview: content.slice(0, 300),
      });
      throw new Error("Não foi possível interpretar a receita gerada.");
    }

    const normalized = normalizeRecipe(parsed);
    if (!normalized) {
      console.log("[PhotoRecipe] normalize failed", {
        runId,
        parsed,
      });
      throw new Error("Não foi possível interpretar a receita gerada.");
    }

    console.log("[PhotoRecipe] success", {
      runId,
      title: normalized.title,
      ingredientsCount: normalized.ingredients.length,
      stepsCount: normalized.steps.length,
    });
    return normalized;
  } catch (error) {
    console.log("[PhotoRecipe] error", {
      runId,
      message: error instanceof Error ? error.message : String(error),
      error,
    });
    throw error;
  }
}
