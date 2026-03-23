import { useSession } from "@/core/hooks/useSession";
import { useCallback, useEffect, useState } from "react";
import type { PurchasesPackage } from "react-native-purchases";
import {
  configureRevenueCat,
  getOfferings,
  getCustomerInfo,
  getPurchasesErrorMessage,
  hasActiveEntitlement,
  identifyRevenueCatUser,
  purchasePackage as purchasePackageRC,
  REVENUECAT_ENTITLEMENT_ID,
  restorePurchases as restorePurchasesRC,
  syncSubscriptionToSupabase,
} from "../data/revenueCatService";
import { DISPLAY_ANNUAL_DISCOUNT, getDisplayPriceBRL } from "../utils/displayPricesBRL";

export type PaywallPlan = "annual" | "monthly";

export interface PackageOption {
  identifier: string;
  plan: PaywallPlan;
  title: string;
  price: string;
  period: string;
  discount?: string;
  package: PurchasesPackage;
}

export function usePaywallVM() {
  const { session } = useSession();
  const userId = session?.user?.id ?? null;

  const [offeringPackages, setOfferingPackages] = useState<PackageOption[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<PaywallPlan>("annual");
  const [isLoadingOfferings, setIsLoadingOfferings] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [purchaseError, setPurchaseError] = useState<string | null>(null);
  const [hasActiveSubscription, setHasActiveSubscription] = useState(false);

  const selectedPackage = offeringPackages.find((p) => p.plan === selectedPlan)?.package ?? null;

  const resolveActiveCustomerInfo = useCallback(
    async (initialCustomerInfo: Awaited<ReturnType<typeof getCustomerInfo>>) => {
      if (hasActiveEntitlement(initialCustomerInfo)) return initialCustomerInfo;

      // Sandbox/Test Store may delay entitlement propagation after purchase/restore.
      for (let attempt = 0; attempt < 3; attempt += 1) {
        await new Promise((r) => setTimeout(r, 1000));
        const refreshedCustomerInfo = await getCustomerInfo();
        if (hasActiveEntitlement(refreshedCustomerInfo)) {
          return refreshedCustomerInfo;
        }
      }

      return initialCustomerInfo;
    },
    [],
  );

  useEffect(() => {
    let cancelled = false;
    const loadOfferings = async (retryCount = 0): Promise<void> => {
      const offering = await getOfferings();
      if (cancelled) return;
      if (offering?.availablePackages?.length) {
        console.log("[PaywallVM] Offerings carregados. Pacotes:", offering.availablePackages.length, offering.availablePackages.map((p) => p.identifier));
        const options: PackageOption[] = offering.availablePackages.map((pkg) => {
          const id = pkg.identifier.toLowerCase();
          const isAnnual = id.includes("annual") || id.includes("yearly") || pkg.packageType === "ANNUAL";
          const plan: PaywallPlan = isAnnual ? "annual" : "monthly";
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
        setOfferingPackages(options);
        const hasAnnual = options.some((o) => o.plan === "annual");
        if (hasAnnual) setSelectedPlan("annual");
        else if (options.length) setSelectedPlan(options[0].plan);
        return;
      }
      if (retryCount < 1) {
        await new Promise((r) => setTimeout(r, 800));
        if (cancelled) return;
        return loadOfferings(retryCount + 1);
      }
      console.warn("[PaywallVM] Nenhum pacote disponível. RevenueCat: crie Offering 'default' e adicione Packages (Products). Veja docs/REVENUECAT_SETUP.md");
    };
    (async () => {
      setIsLoadingOfferings(true);
      try {
        const configured = await configureRevenueCat();
        if (!configured) {
          if (!cancelled) {
            setPurchaseError("RevenueCat não configurado. Verifique as chaves no .env.");
          }
          return;
        }
        if (userId) {
          await identifyRevenueCatUser(userId);
        }
        const customerInfo = await getCustomerInfo();
        if (!cancelled) {
          setHasActiveSubscription(hasActiveEntitlement(customerInfo));
        }
        await loadOfferings();
      } catch (e) {
        if (!cancelled) console.warn("[PaywallVM] getOfferings error:", e);
      } finally {
        if (!cancelled) setIsLoadingOfferings(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userId]);

  const purchase = useCallback(async (): Promise<boolean> => {
    console.log("[PaywallVM] purchase() chamado. userId:", !!userId, "selectedPackage:", selectedPackage?.identifier);
    if (!userId) {
      setPurchaseError("Faça login para assinar.");
      return false;
    }
    if (!selectedPackage) {
      setPurchaseError("Selecione um plano.");
      return false;
    }
    setIsPurchasing(true);
    setPurchaseError(null);
    try {
      console.log("[PaywallVM] Iniciando compra do pacote:", selectedPackage.identifier);
      const purchaseCustomerInfo = await purchasePackageRC(selectedPackage);
      const customerInfo = await resolveActiveCustomerInfo(purchaseCustomerInfo);
      const active = hasActiveEntitlement(customerInfo);
      console.log("[PaywallVM] Compra concluída. entitlement ativo:", active);
      if (active) {
        await syncSubscriptionToSupabase(userId, customerInfo);
        console.log("[PaywallVM] Supabase sincronizado. Assinatura ativa.");
        return true;
      }
      console.warn(
        "[PaywallVM] Compra ok mas entitlement '" +
          REVENUECAT_ENTITLEMENT_ID +
          "' inativo. No RevenueCat: Products devem estar ligados ao Entitlement '" +
          REVENUECAT_ENTITLEMENT_ID +
          "'.",
      );
      setPurchaseError(
        "Compra registrada, mas o acesso Pro não foi ativado. No RevenueCat, ligue os produtos ao entitlement '" +
          REVENUECAT_ENTITLEMENT_ID +
          "'. Ou toque em Restaurar compras.",
      );
      return false;
    } catch (e: unknown) {
      console.warn("[PaywallVM] Erro na compra:", e);
      const message = getPurchasesErrorMessage(e);
      if (message) setPurchaseError(message);
      return false;
    } finally {
      setIsPurchasing(false);
    }
  }, [resolveActiveCustomerInfo, userId, selectedPackage]);

  const restore = useCallback(async (): Promise<boolean> => {
    console.log("[PaywallVM] restore() chamado. userId:", !!userId);
    if (!userId) {
      setPurchaseError("Faça login para restaurar.");
      return false;
    }
    setIsPurchasing(true);
    setPurchaseError(null);
    try {
      const restoreCustomerInfo = await restorePurchasesRC();
      const customerInfo = await resolveActiveCustomerInfo(restoreCustomerInfo);
      const active = hasActiveEntitlement(customerInfo);
      console.log("[PaywallVM] Restore concluído. entitlement ativo:", active);
      if (active) {
        await syncSubscriptionToSupabase(userId, customerInfo);
        console.log("[PaywallVM] Supabase sincronizado após restore.");
        return true;
      }
      setPurchaseError("Nenhuma assinatura ativa encontrada.");
      return false;
    } catch (e: unknown) {
      console.warn("[PaywallVM] Erro no restore:", e);
      const message = getPurchasesErrorMessage(e);
      if (message) setPurchaseError(message);
      return false;
    } finally {
      setIsPurchasing(false);
    }
  }, [resolveActiveCustomerInfo, userId]);

  return {
    offeringPackages,
    selectedPlan,
    setSelectedPlan,
    selectedPackage,
    isLoadingOfferings,
    isPurchasing,
    purchaseError,
    purchase,
    restore,
    hasOfferings: offeringPackages.length > 0,
    hasActiveSubscription,
  };
}
