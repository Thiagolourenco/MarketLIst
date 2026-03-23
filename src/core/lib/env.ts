import Constants from "expo-constants";

export const SUPABASE_URL =
  Constants.expoConfig?.extra?.supabaseUrl ||
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  "";
export const SUPABASE_ANON_KEY =
  Constants.expoConfig?.extra?.supabaseAnonKey ||
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ||
  // Backward-compat with older env naming in this repo
  process.env.EXPO_PUBLIC_SUPABASE_KEY ||
  "";

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  throw new Error(
    [
      "Supabase não configurado: faltam variáveis de ambiente.",
      "Crie um arquivo .env na raiz do projeto com:",
      "  EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co",
      "  EXPO_PUBLIC_SUPABASE_KEY=<anon key>  (ou EXPO_PUBLIC_SUPABASE_ANON_KEY)",
      "Copie de .env.example e preencha. Veja docs/ENV.md.",
      "Depois reinicie o bundler (pare e rode npx expo start de novo).",
    ].join("\n"),
  );
}
