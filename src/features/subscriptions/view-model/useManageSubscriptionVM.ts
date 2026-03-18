import { useSession } from "@/core/hooks/useSession";
import { useCallback, useEffect, useState } from "react";
import type { PurchasesPackage } from "react-native-purchases";
import {
  getCustomerInfo,
  getOfferings,
  getPurchasesErrorMessage,
  getSubscriptionDisplayFromCustomerInfo,
  hasActiveEntitlement,
  presentCustomerCenter,
  purchasePackage as purchasePackageRC,
  syncSubscriptionToSupabase,
} from "../data/revenueCatService";
import { DISPLAY_ANNUAL_DISCOUNT, getDisplayPriceBRL } from "../utils/displayPricesBRL";
import type { PackageOption } from "./usePaywallVM";

function mapOfferingToOptions(offering: { availablePackages: PurchasesPackage[] } | null): PackageOption[] {
  if (!offering?.availablePackages?.length) return [];
  return offering.availablePackages.map((pkg) => {
    const id = pkg.identifier.toLowerCase();
    const isAnnual =
      id.includes("annual") ||
      id.includes("yearly") ||
      (pkg as PurchasesPackage & { packageType?: string }).packageType === "ANNUAL";
    const plan = isAnnual ? ("annual" as const) : ("monthly" as const);
    const period = isAnnual ? "year" : "month";
    const price = getDisplayPriceBRL(plan);
    return {
      identifier: pkg.identifier,
      plan,
      title: isAnnual ? "Annual Plan" : "Monthly Plan",
      price,
      period,
      discount: isAnnual ? DISPLAY_ANNUAL_DISCOUNT : undefined,
      package: pkg,
    };
  });
}

export function useManageSubscriptionVM() {
  const { session } = useSession();
  const userId = session?.user?.id ?? null;

  const [subscriptionInfo, setSubscriptionInfo] = useState(
    getSubscriptionDisplayFromCustomerInfo(null),
  );
  const [packageOptions, setPackageOptions] = useState<PackageOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSwitching, setIsSwitching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const currentPlan = subscriptionInfo.plan;
  const otherPackageOption = packageOptions.find((p) => p.plan !== currentPlan) ?? null;
  const hasActiveSubscription = subscriptionInfo.isActive && subscriptionInfo.plan != null;

  const refresh = useCallback(async () => {
    setError(null);
    try {
      const [customerInfo, offering] = await Promise.all([
        getCustomerInfo(),
        getOfferings(),
      ]);
      setSubscriptionInfo(getSubscriptionDisplayFromCustomerInfo(customerInfo));
      setPackageOptions(mapOfferingToOptions(offering));
    } catch (e) {
      console.warn("[ManageSubscriptionVM] refresh error:", e);
      setError("Não foi possível carregar os dados da assinatura.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoading(true);
      await refresh();
      if (cancelled) return;
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh]);

  const switchToPlan = useCallback(async (): Promise<boolean> => {
    if (!userId || !otherPackageOption) return false;
    setIsSwitching(true);
    setError(null);
    try {
      const customerInfo = await purchasePackageRC(otherPackageOption.package);
      const active = hasActiveEntitlement(customerInfo);
      if (active) {
        await syncSubscriptionToSupabase(userId, customerInfo);
        setSubscriptionInfo(getSubscriptionDisplayFromCustomerInfo(customerInfo));
        return true;
      }
      setError("Troca concluída na loja, mas o acesso não foi ativado. Tente novamente em instantes.");
      return false;
    } catch (e: unknown) {
      const message = getPurchasesErrorMessage(e);
      if (message) setError(message);
      return false;
    } finally {
      setIsSwitching(false);
    }
  }, [userId, otherPackageOption]);

  const openCancelManagement = useCallback(async (): Promise<boolean> => {
    const opened = await presentCustomerCenter();
    if (opened) return true;
    setError(
      "Para cancelar, use as configurações de assinatura da sua loja (App Store ou Google Play) na conta do dispositivo.",
    );
    return false;
  }, []);

  return {
    subscriptionInfo,
    currentPlan,
    otherPackageOption,
    hasActiveSubscription,
    packageOptions,
    isLoading,
    isSwitching,
    error,
    refresh,
    switchToPlan,
    openCancelManagement,
  };
}
