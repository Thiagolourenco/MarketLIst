/**
 * Preços de exibição em Real (BRL) para o paywall.
 * Use estes valores para exibir no app; a cobrança real segue a loja (App Store / Google Play).
 */

/** Preço mensal em R$ (exibição). */
export const DISPLAY_PRICE_MONTHLY_BRL = 9.9;

/** Preço anual em R$ (exibição). */
export const DISPLAY_PRICE_ANNUAL_BRL = 69.9;

/** Desconto do plano anual em relação a 12x o mensal: (12 * mensal - anual) / (12 * mensal). */
function getAnnualDiscountPercent(): number {
  const fullYearMonthly = DISPLAY_PRICE_MONTHLY_BRL * 12;
  const saving = fullYearMonthly - DISPLAY_PRICE_ANNUAL_BRL;
  if (fullYearMonthly <= 0) return 0;
  return Math.round((saving / fullYearMonthly) * 100);
}

/** Texto do desconto para o plano anual (ex.: "Economize 41%"). */
export const DISPLAY_ANNUAL_DISCOUNT = `Economize ${getAnnualDiscountPercent()}%`;

function formatBrl(value: number): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

/** Preço formatado para exibição: "R$ 9,90" ou "R$ 69,90". */
export function getDisplayPriceBRL(plan: "annual" | "monthly"): string {
  const value = plan === "annual" ? DISPLAY_PRICE_ANNUAL_BRL : DISPLAY_PRICE_MONTHLY_BRL;
  return `R$ ${formatBrl(value)}`;
}
