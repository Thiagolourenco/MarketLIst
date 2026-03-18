/**
 * Converte preço em dólar para exibição em real (BRL).
 * Use quando a loja retorna priceString em USD e você quer exibir em R$ no app.
 * A cobrança real segue o que está configurado na App Store / Google Play.
 */

const USD_TO_BRL =
  typeof process !== "undefined" && process.env?.EXPO_PUBLIC_USD_TO_BRL_RATE != null
    ? Number(process.env.EXPO_PUBLIC_USD_TO_BRL_RATE)
    : 6;

/**
 * Se o preço vier em formato USD (ex.: "$79.98" ou "$9.99/month"), converte para R$ e formata.
 * Caso contrário, devolve o valor original (ex.: já "R$ 79,98").
 */
export function formatPriceForDisplay(priceString: string, period: string): string {
  if (!priceString || typeof priceString !== "string") return priceString;

  const trimmed = priceString.trim();
  // Já está em real?
  if (/R\$\s*\d|BRL|reais?/i.test(trimmed)) return priceString;

  // Tenta extrair número de formato USD: $79.98 ou $79.98/year etc.
  const match = trimmed.match(/\$?\s*(\d+(?:[.,]\d+)?)/);
  if (!match) return priceString;

  const numStr = match[1].replace(",", ".");
  const valueUsd = parseFloat(numStr);
  if (Number.isNaN(valueUsd)) return priceString;

  const valueBrl = valueUsd * USD_TO_BRL;
  const formatted = valueBrl.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

  return `R$ ${formatted}`;
}
