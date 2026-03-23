/**
 * RevenueCat: configuração, compra e sincronização com Supabase.
 *
 * Chaves no .env (uma das opções):
 * - EXPO_PUBLIC_REVENUECAT_API_KEY_TEST — teste (iOS + Android); recomendado para dev.
 * - EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE e EXPO_PUBLIC_REVENUECAT_API_KEY_GOOGLE — produção.
 *
 * Em Expo Go o SDK pode rodar em Preview Mode; compras reais exigem development build.
 */

import { Platform } from "react-native";
import Purchases, {
  CustomerInfo,
  LOG_LEVEL,
  PurchasesOffering,
  PurchasesPackage,
} from "react-native-purchases";
import { supabase } from "@/core/lib/supabase";

/**
 * ID do entitlement no dashboard RevenueCat.
 * Deve ser exatamente o "Identifier" do entitlement (ex.: "pro" ou "MarketList Pro").
 * Configurável via .env: EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID
 */
export const REVENUECAT_ENTITLEMENT_ID =
  process.env.EXPO_PUBLIC_REVENUECAT_ENTITLEMENT_ID?.trim() || "MarketList.Pro";

/** ID do offering padrão no RevenueCat (ex.: "default"). */
export const REVENUECAT_DEFAULT_OFFERING_ID = "default";

function normalizeEntitlementId(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

function findActiveEntitlement(customerInfo: CustomerInfo | null) {
  if (!customerInfo) return null;
  const active = customerInfo.entitlements.active;

  // 1) Exact match from configured identifier
  if (active[REVENUECAT_ENTITLEMENT_ID]) {
    return active[REVENUECAT_ENTITLEMENT_ID];
  }

  // 2) Case-insensitive fallback for identifier drift (e.g. "pro" vs "MarketList.Pro")
  const normalizedTarget = REVENUECAT_ENTITLEMENT_ID.toLowerCase();
  const matchedKey = Object.keys(active).find(
    (key) => key.toLowerCase() === normalizedTarget,
  );
  if (matchedKey) return active[matchedKey];

  // 3) Normalized match (ignores spaces, dots, dashes, case)
  const normalizedConfiguredId = normalizeEntitlementId(REVENUECAT_ENTITLEMENT_ID);
  const normalizedMatchKey = Object.keys(active).find(
    (key) => normalizeEntitlementId(key) === normalizedConfiguredId,
  );
  if (normalizedMatchKey) return active[normalizedMatchKey];

  // 4) Legacy aliases commonly used in this project
  const aliases = ["pro", "marketlist.pro", "marketlist pro", "marketlistpro"];
  const aliasKey = Object.keys(active).find((key) =>
    aliases.some((alias) => normalizeEntitlementId(alias) === normalizeEntitlementId(key)),
  );
  if (aliasKey) return active[aliasKey];

  if (__DEV__) {
    console.log(
      "[RevenueCat] Nenhum entitlement ativo compatível. configurado:",
      REVENUECAT_ENTITLEMENT_ID,
      "ativos:",
      Object.keys(active),
    );
  }

  return null;
}

function getRevenueCatApiKey(): string | null {
  const testKey = process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_TEST?.trim();
  if (testKey) return testKey;
  if (Platform.OS === "ios") {
    return process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE?.trim() ?? null;
  }
  if (Platform.OS === "android") {
    return process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_GOOGLE?.trim() ?? null;
  }
  return process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_APPLE?.trim() ?? null;
}

function isTestKey(apiKey: string): boolean {
  return apiKey.startsWith("test_") || !!process.env.EXPO_PUBLIC_REVENUECAT_API_KEY_TEST;
}

let isConfigured = false;

/**
 * Configura o SDK do RevenueCat. Chamar uma vez no app (ex.: no root layout ou ao entrar em (app)).
 * Idempotente: se já configurado, retorna true sem chamar a API de novo.
 * Se nenhuma chave estiver definida, não configura (compras não funcionarão).
 */
export async function configureRevenueCat(): Promise<boolean> {
  if (isConfigured) return true;
  const apiKey = getRevenueCatApiKey();
  if (!apiKey) {
    if (__DEV__) {
      console.log("[RevenueCat] API key não configurada; SDK não inicializado.");
    }
    return false;
  }
  try {
    await Purchases.configure({ apiKey });
    if (__DEV__) {
      Purchases.setLogLevel(isTestKey(apiKey) ? LOG_LEVEL.VERBOSE : LOG_LEVEL.DEBUG);
    }
    isConfigured = true;
    return true;
  } catch (e) {
    console.warn("[RevenueCat] configure error:", e);
    return false;
  }
}

/**
 * Identifica o usuário no RevenueCat (usar após login).
 * Assim as compras ficam associadas ao userId do Supabase.
 */
export async function identifyRevenueCatUser(userId: string): Promise<void> {
  if (!isConfigured) return;
  try {
    const { customerInfo } = await Purchases.logIn(userId);
    if (__DEV__) {
      console.log("[RevenueCat] logIn ok", !!customerInfo.entitlements.active[REVENUECAT_ENTITLEMENT_ID]);
    }
  } catch (e) {
    console.warn("[RevenueCat] logIn error:", e);
  }
}

/**
 * Remove a identificação (chamar no logout).
 */
export async function logoutRevenueCat(): Promise<void> {
  if (!isConfigured) return;
  try {
    await Purchases.logOut();
  } catch (e) {
    console.warn("[RevenueCat] logOut error:", e);
  }
}

/**
 * Retorna o offering atual (pacotes disponíveis para compra).
 * Os preços vêm da App Store / Google Play; configure Products + Offering no dashboard RevenueCat.
 */
export async function getOfferings(): Promise<PurchasesOffering | null> {
  if (!isConfigured) {
    console.log("[RevenueCat] getOfferings: SDK não configurado.");
    return null;
  }
  try {
    const offerings = await Purchases.getOfferings();
    const offeringIds = Object.keys(offerings.all ?? {});
    console.log("[RevenueCat] getOfferings: ids disponíveis:", offeringIds, "current:", offerings.current?.identifier ?? "null");
    const current = offerings.current ?? offerings.all[REVENUECAT_DEFAULT_OFFERING_ID] ?? null;
    if (!current) {
      console.warn("[RevenueCat] Nenhum offering 'current' ou '" + REVENUECAT_DEFAULT_OFFERING_ID + "'. Crie no dashboard: Project → Offerings → New (identifier: default).");
      return null;
    }
    const count = current.availablePackages?.length ?? 0;
    if (count === 0) {
      console.warn("[RevenueCat] Offering sem pacotes. No dashboard: Offerings → default → adicione Packages (Annual, Monthly) ligados aos Products.");
    } else {
      console.log("[RevenueCat] Offering atual:", current.identifier, "pacotes:", count);
    }
    return current;
  } catch (e) {
    console.warn("[RevenueCat] getOfferings error:", e);
    return null;
  }
}

/**
 * Verifica se o usuário tem o entitlement ativo (assinatura ou trial).
 */
export function hasActiveEntitlement(customerInfo: CustomerInfo | null): boolean {
  return !!findActiveEntitlement(customerInfo);
}

/** Status para exibição na tela de gerenciar assinatura. */
export type SubscriptionDisplayStatus = "active" | "trial" | "expired" | "free";

export interface SubscriptionDisplayInfo {
  plan: "annual" | "monthly" | null;
  expiresAt: string | null;
  isActive: boolean;
  status: SubscriptionDisplayStatus;
}

/**
 * Extrai dados para exibir na UI (plano atual, validade, status).
 */
export function getSubscriptionDisplayFromCustomerInfo(
  customerInfo: CustomerInfo | null,
): SubscriptionDisplayInfo {
  if (!customerInfo) {
    return { plan: null, expiresAt: null, isActive: false, status: "free" };
  }
  const entitlement = findActiveEntitlement(customerInfo);
  if (!entitlement) {
    return { plan: null, expiresAt: null, isActive: false, status: "free" };
  }
  const expiresAt = entitlement.expirationDate ?? null;
  const isActive = entitlement.expirationDate
    ? new Date(entitlement.expirationDate) > new Date()
    : true;
  const status: SubscriptionDisplayStatus = isActive
    ? entitlement.periodType === "trial"
      ? "trial"
      : "active"
    : "expired";
  const productId = entitlement.productIdentifier ?? null;
  const plan: "annual" | "monthly" | null =
    productId?.toLowerCase().includes("annual") || productId?.toLowerCase().includes("yearly")
      ? "annual"
      : productId?.toLowerCase().includes("monthly") || productId?.toLowerCase().includes("month")
        ? "monthly"
        : null;
  return {
    plan,
    expiresAt: expiresAt ? new Date(expiresAt).toISOString() : null,
    isActive,
    status,
  };
}

/** Mensagem amigável para erros de compra/restore. */
export function getPurchasesErrorMessage(error: unknown): string {
  if (error == null) return "Erro ao processar.";
  const msg = typeof (error as { message?: string }).message === "string"
    ? (error as { message: string }).message
    : String(error);
  const lower = msg.toLowerCase();
  if (lower.includes("cancelled") || lower.includes("canceled") || lower.includes("user cancelled")) {
    return ""; // usuário cancelou; não mostrar erro
  }
  if (lower.includes("network") || lower.includes("internet") || lower.includes("connection")) {
    return "Sem conexão. Verifique sua internet e tente novamente.";
  }
  if (lower.includes("not allowed") || lower.includes("restricted")) {
    return "Compras não permitidas neste dispositivo ou conta.";
  }
  if (lower.includes("already own") || lower.includes("already purchased")) {
    return "Você já possui este plano. Use \"Restaurar compras\" se não estiver ativo.";
  }
  return msg || "Erro ao processar. Tente novamente.";
}

/**
 * Compra um pacote. Retorna o CustomerInfo atualizado em sucesso.
 */
export async function purchasePackage(pkg: PurchasesPackage): Promise<CustomerInfo | null> {
  if (!isConfigured) return null;
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return customerInfo;
  } catch (e) {
    throw e;
  }
}

/**
 * Restaura compras anteriores.
 */
export async function restorePurchases(): Promise<CustomerInfo | null> {
  if (!isConfigured) return null;
  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo;
  } catch (e) {
    throw e;
  }
}

/**
 * Obtém o CustomerInfo atual (útil para checar status sem comprar).
 */
export async function getCustomerInfo(): Promise<CustomerInfo | null> {
  if (!isConfigured) return null;
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return customerInfo;
  } catch (e) {
    console.warn("[RevenueCat] getCustomerInfo error:", e);
    return null;
  }
}

/**
 * Mapeia CustomerInfo do RevenueCat para subscription_status e datas no Supabase.
 */
function mapCustomerInfoToSubscription(customerInfo: CustomerInfo | null): {
  subscription_status: string;
  subscription_plan: string | null;
  subscription_expires_at: string | null;
} {
  if (!customerInfo) {
    return { subscription_status: "free", subscription_plan: null, subscription_expires_at: null };
  }
  const entitlement = findActiveEntitlement(customerInfo);
  if (!entitlement) {
    return { subscription_status: "free", subscription_plan: null, subscription_expires_at: null };
  }
  const expiresAt = entitlement.expirationDate ?? null;
  const isActive = entitlement.expirationDate ? new Date(entitlement.expirationDate) > new Date() : true;
  const status = isActive ? (entitlement.periodType === "trial" ? "trial" : "active") : "expired";
  const productId = entitlement.productIdentifier ?? null;
  const plan = productId?.toLowerCase().includes("annual") || productId?.toLowerCase().includes("yearly")
    ? "annual"
    : productId?.toLowerCase().includes("monthly") || productId?.toLowerCase().includes("month")
      ? "monthly"
      : null;

  return {
    subscription_status: status,
    subscription_plan: plan,
    subscription_expires_at: expiresAt ? new Date(expiresAt).toISOString() : null,
  };
}

/**
 * Sincroniza o status de assinatura do RevenueCat para user_profiles no Supabase.
 * Chamar após compra ou restore bem-sucedido.
 */
export async function syncSubscriptionToSupabase(
  userId: string,
  customerInfo: CustomerInfo | null,
): Promise<boolean> {
  const { subscription_status, subscription_plan, subscription_expires_at } =
    mapCustomerInfoToSubscription(customerInfo);
  try {
    const { error } = await supabase
      .from("user_profiles")
      .upsert(
        {
          id: userId,
          subscription_status,
          subscription_plan,
          subscription_expires_at,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );
    if (error) {
      console.warn("[RevenueCat] syncSubscriptionToSupabase error:", error);
      return false;
    }
    return true;
  } catch (e) {
    console.warn("[RevenueCat] syncSubscriptionToSupabase error:", e);
    return false;
  }
}

/**
 * Abre o Customer Center do RevenueCat (gerenciar assinatura, cancelar, restaurar).
 * Requer react-native-purchases-ui instalado. Se não estiver, retorna false e não quebra o app.
 */
export async function presentCustomerCenter(): Promise<boolean> {
  if (!isConfigured) return false;
  try {
    const RevenueCatUI = await import("react-native-purchases-ui").then((m) => m.default);
    await RevenueCatUI.presentCustomerCenter();
    return true;
  } catch (e) {
    if (__DEV__) {
      console.log("[RevenueCat] Customer Center não disponível (react-native-purchases-ui?).", e);
    }
    return false;
  }
}
