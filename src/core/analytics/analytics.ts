/**
 * Analytics: eventos do funil (auth → paywall → preferências → primeiro plano).
 * Implementação padrão: no-op. Para enviar a um provedor (Firebase, PostHog, etc.),
 * configure getAnalyticsImpl() para retornar sua implementação.
 */

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

export interface AnalyticsImplementation {
  logEvent(name: string, params?: AnalyticsParams): void | Promise<void>;
  setUserId(userId: string | null): void | Promise<void>;
}

let impl: AnalyticsImplementation | null = null;

function noop(): void {}
const noopImpl: AnalyticsImplementation = {
  logEvent: noop,
  setUserId: noop,
};

export function setAnalyticsImplementation(implementation: AnalyticsImplementation | null): void {
  impl = implementation;
}

function getImpl(): AnalyticsImplementation {
  return impl ?? noopImpl;
}

export function logEvent(name: string, params?: AnalyticsParams): void {
  try {
    getImpl().logEvent(name, params);
  } catch {
    // ignore
  }
}

export function setUserId(userId: string | null): void {
  try {
    getImpl().setUserId(userId);
  } catch {
    // ignore
  }
}

// ——— Eventos do funil ———

export function logSignIn(method?: string): void {
  logEvent("sign_in", method ? { method } : undefined);
}

export function logSignUp(method?: string): void {
  logEvent("sign_up", method ? { method } : undefined);
}

export function logPaywallView(): void {
  logEvent("paywall_view");
}

export function logSubscriptionStart(plan: "annual" | "monthly"): void {
  logEvent("subscription_start", { plan });
}

export function logPreferencesCompleted(source: "setup" | "settings"): void {
  logEvent("preferences_completed", { source });
}

export function logPlanGenerated(listId: string): void {
  logEvent("plan_generated", { list_id: listId });
}

export function logScreenView(screenName: string): void {
  logEvent("screen_view", { screen_name: screenName });
}
