import { Button, Typography } from "@/src/core/ui";
import { useI18n } from "@/src/core/i18n";
import { BackArrowIcon, CheckGreenIcon } from "@/src/core/ui/icons";
import { useToast } from "@/core/context/ToastContext";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PlanCard } from "../components";
import { getDisplayPriceBRL } from "../utils/displayPricesBRL";
import { useManageSubscriptionVM } from "../view-model/useManageSubscriptionVM";

function formatExpiresAt(iso: string | null): string {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return "";
  }
}

export function ManageSubscriptionView() {
  const { tr } = useI18n();
  const toast = useToast();
  const {
    subscriptionInfo,
    currentPlan,
    otherPackageOption,
    hasActiveSubscription,
    isLoading,
    isSwitching,
    error,
    refresh,
    switchToPlan,
    openCancelManagement,
  } = useManageSubscriptionVM();

  const handleSwitchPlan = async () => {
    const success = await switchToPlan();
    if (success) {
      toast.success(tr("Plano alterado com sucesso!"));
      refresh();
    }
  };

  const handleCancelManagement = async () => {
    const opened = await openCancelManagement();
    if (opened) refresh();
  };

  const handleAssinar = () => {
    router.push("/(app)/paywall");
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <SafeAreaView edges={["top"]} style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
              <BackArrowIcon width={24} height={24} color="#1F2925" />
            </TouchableOpacity>
            <Text style={styles.title}>{tr("Gerenciar assinatura")}</Text>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#34C759" />
            <Text style={styles.loadingText}>{tr("Carregando…")}</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  const planLabel = currentPlan === "annual" ? "Anual" : currentPlan === "monthly" ? "Mensal" : null;
  const statusLabel =
    subscriptionInfo.status === "trial"
      ? "Período de teste"
      : subscriptionInfo.status === "active"
        ? "Ativo"
        : subscriptionInfo.status === "expired"
          ? "Expirado"
          : null;

  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton} activeOpacity={0.7}>
            <BackArrowIcon width={24} height={24} color="#1F2925" />
          </TouchableOpacity>
          <Text style={styles.title}>{tr("Gerenciar assinatura")}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {/* Assinatura atual */}
          <View style={styles.section}>
            <Typography style={styles.sectionTitle}>{tr("Assinatura atual")}</Typography>
            {hasActiveSubscription && planLabel ? (
              <View style={styles.currentCard}>
                <View style={styles.currentCardHeader}>
                  <View style={styles.currentPlanBadge}>
                    <CheckGreenIcon width={20} height={20} color="#fff" />
                  </View>
                  <View style={styles.currentPlanText}>
                    <View style={styles.currentPlanNameRow}>
                      <Text style={styles.currentPlanName}>Plano {planLabel}</Text>
                      {currentPlan ? (
                        <Text style={styles.currentPlanPrice}>
                          {getDisplayPriceBRL(currentPlan)}/{currentPlan === "annual" ? "ano" : "mês"}
                        </Text>
                      ) : null}
                    </View>
                    {statusLabel ? (
                      <Text style={styles.currentPlanStatus}>{statusLabel}</Text>
                    ) : null}
                  </View>
                </View>
                {subscriptionInfo.expiresAt ? (
                  <Text style={styles.expiresText}>
                    Renovação em {formatExpiresAt(subscriptionInfo.expiresAt)}
                  </Text>
                ) : null}
              </View>
            ) : (
              <View style={styles.noPlanCard}>
                <Text style={styles.noPlanText}>{tr("Você não tem assinatura ativa.")}</Text>
                <Button
                  title={tr("Assinar agora")}
                  onPress={handleAssinar}
                  variant="cta"
                  style={styles.assinarButton}
                />
              </View>
            )}
          </View>

          {/* Trocar de plano */}
          {hasActiveSubscription && otherPackageOption ? (
            <View style={styles.section}>
              <Typography style={styles.sectionTitle}>{tr("Trocar de plano")}</Typography>
              <PlanCard
                title={otherPackageOption.title}
                price={otherPackageOption.price}
                period={otherPackageOption.period}
                discount={otherPackageOption.discount}
                isSelected={false}
                showMostPopular={otherPackageOption.plan === "annual"}
                onPress={() => {}}
              />
              <Button
                title={isSwitching ? tr("Alterando…") : `${tr("Mudar para")} ${otherPackageOption.title}`}
                onPress={handleSwitchPlan}
                variant="primary"
                disabled={isSwitching}
                activeIndicator={isSwitching}
                style={styles.switchButton}
              />
            </View>
          ) : null}

          {/* Cancelar assinatura */}
          {hasActiveSubscription ? (
            <View style={styles.section}>
              <Typography style={styles.sectionTitle}>{tr("Cancelar assinatura")}</Typography>
              <Text style={styles.cancelHint}>
                Para cancelar ou alterar a renovação automática, use o gerenciador da sua loja
                (App Store ou Google Play).
              </Text>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={handleCancelManagement}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>{tr("Abrir gerenciador de assinatura")}</Text>
              </TouchableOpacity>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  safeArea: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    backgroundColor: "#fff",
  },
  backButton: {
    padding: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2925",
  },
  headerSpacer: {
    width: 32,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: "#6B7280",
  },
  errorBox: {
    marginBottom: 16,
    padding: 12,
    backgroundColor: "#FEE2E2",
    borderRadius: 12,
  },
  errorText: {
    fontSize: 14,
    color: "#DC2626",
    textAlign: "center",
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#6B7280",
    marginBottom: 12,
    textTransform: "uppercase",
  },
  currentCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 16,
  },
  currentCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  currentPlanBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#34C759",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  currentPlanText: {
    flex: 1,
  },
  currentPlanNameRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  currentPlanName: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1F2925",
  },
  currentPlanStatus: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 2,
  },
  currentPlanPrice: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1F2925",
  },
  expiresText: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 4,
  },
  noPlanCard: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    padding: 20,
    alignItems: "center",
  },
  noPlanText: {
    fontSize: 16,
    color: "#6B7280",
    marginBottom: 16,
  },
  assinarButton: {
    alignSelf: "stretch",
  },
  switchButton: {
    marginTop: 12,
  },
  cancelHint: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 12,
    lineHeight: 20,
  },
  cancelButton: {
    alignSelf: "stretch",
    height: 56,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FFF",
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "#DC2626",
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#DC2626",
  },
});
