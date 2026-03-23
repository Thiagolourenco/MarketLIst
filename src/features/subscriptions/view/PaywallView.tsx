import { Button, Typography } from "@/src/core/ui";
import { useI18n } from "@/src/core/i18n";
import {
  BookmarkIcon,
  CameraIcon,
  FilterIcon,
  InfinityIcon,
  SmartKitchenIcon,
} from "@/src/core/ui/icons";
import { useToast } from "@/core/context/ToastContext";
import { logPaywallView, logSubscriptionStart } from "@/src/core/analytics";
import { LEGAL_URLS } from "@/src/core/lib/constants";
import { openBrowserAsync } from "expo-web-browser";
import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
  withDelay,
} from "react-native-reanimated";
import { PlanCard } from "../components";
import { DISPLAY_ANNUAL_DISCOUNT, getDisplayPriceBRL } from "../utils/displayPricesBRL";
import { usePaywallVM } from "../view-model/usePaywallVM";

const SUCCESS_DELAY_MS = 2200;

interface FeatureItem {
  icon: React.ReactNode;
  text: string;
}

const features: FeatureItem[] = [
  { icon: <InfinityIcon />, text: "Unlimited AI Meal Plans" },
  { icon: <FilterIcon />, text: "Advanced Recipe Filters" },
  { icon: <CameraIcon />, text: "Scan Ingredients from Your Pantry" },
  { icon: <BookmarkIcon />, text: "Save Favorite Recipes" },
];

export function PaywallView() {
  const { tr } = useI18n();
  const toast = useToast();
  const {
    offeringPackages,
    selectedPlan,
    setSelectedPlan,
    isLoadingOfferings,
    isPurchasing,
    purchaseError,
    purchase,
    restore,
    hasOfferings,
    hasActiveSubscription,
  } = usePaywallVM();

  const handleSelectPlan = (plan: "annual" | "monthly") => {
    console.log("[Paywall] Plano selecionado:", plan);
    setSelectedPlan(plan);
  };

  const [showSuccess, setShowSuccess] = useState(false);
  const successScale = useSharedValue(0);
  const successOpacity = useSharedValue(0);
  const checkOpacity = useSharedValue(0);

  useEffect(() => {
    if (!showSuccess) return;
    successScale.value = withSequence(
      withSpring(1, { damping: 12, stiffness: 120 }),
      withDelay(200, withSpring(1.08, { damping: 10, stiffness: 100 })),
      withSpring(1),
    );
    successOpacity.value = withTiming(1, { duration: 300 });
    checkOpacity.value = withDelay(400, withTiming(1, { duration: 400 }));
  }, [showSuccess, successScale, successOpacity, checkOpacity]);

  const goToPreferencesSetup = () => {
    setShowSuccess(false);
    router.replace("/(app)/preferences-setup");
  };

  useEffect(() => {
    if (!showSuccess) return;
    const t = setTimeout(goToPreferencesSetup, SUCCESS_DELAY_MS);
    return () => clearTimeout(t);
  }, [showSuccess]);

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: successScale.value }],
    opacity: successOpacity.value,
  }));
  const animatedCheckStyle = useAnimatedStyle(() => ({ opacity: checkOpacity.value }));

  useEffect(() => {
    logPaywallView();
  }, []);

  useEffect(() => {
    if (!hasActiveSubscription) return;
    router.replace("/(app)/home");
  }, [hasActiveSubscription]);

  const handleStartTrial = async () => {
    console.log("[Paywall] CTA pressionado. hasOfferings:", hasOfferings, "selectedPlan:", selectedPlan);
    if (hasOfferings) {
      const success = await purchase();
      console.log("[Paywall] Resultado da compra:", success);
      if (success) {
        logSubscriptionStart(selectedPlan);
        toast.success(tr("Plano assinado com sucesso!"));
        setShowSuccess(true);
        return;
      }
      return;
    }
    toast.error("Planos indisponíveis no momento. Tente novamente em alguns segundos.");
  };

  const handleRestore = async () => {
    console.log("[Paywall] Restaurar compras pressionado.");
    const success = await restore();
    console.log("[Paywall] Resultado do restore:", success);
    if (success) {
      toast.success(tr("Assinatura restaurada com sucesso!"));
      setShowSuccess(true);
    }
  };

  const openPrivacy = () => openBrowserAsync(LEGAL_URLS.PRIVACY_POLICY);
  const openTerms = () => openBrowserAsync(LEGAL_URLS.TERMS_OF_SERVICE);

  return (
    <>
      <Modal visible={showSuccess} transparent animationType="none" statusBarTranslucent>
        <View style={styles.successOverlay}>
          <Animated.View style={[styles.successCard, animatedCardStyle]}>
            <Animated.View style={[styles.successCheckWrap, animatedCheckStyle]}>
              <Text style={styles.successEmoji}>✓</Text>
            </Animated.View>
            <Text style={styles.successTitle}>{tr("Obrigado por assinar!")}</Text>
            <Text style={styles.successSubtitle}>{tr("Bem-vindo ao Pro 🎉")}</Text>
            <Text style={styles.successMessage}>
              {tr("Agora vamos configurar suas preferências alimentares para personalizar suas receitas.")}
            </Text>
            <Text style={styles.successHint}>{tr("Redirecionando…")}</Text>
          </Animated.View>
        </View>
      </Modal>

      <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Header Icon */}
          <View style={styles.iconContainer}>
            <SmartKitchenIcon width={48} height={48} color="white" />
          </View>

          {/* Title */}
          <Typography variant="title" style={styles.title}>
            {tr("Unlock Your Smart Kitchen")}
          </Typography>

          {/* Description */}
          <Typography variant="description" style={styles.description}>
            {tr("Go Pro to save time, reduce food waste, and enjoy endless meal inspiration.")}
          </Typography>

          {/* Features List */}
          <View style={styles.featuresContainer}>
            {features.map((feature, index) => (
              <View key={index} style={styles.featureItem}>
                <View style={styles.featureIconContainer}>{feature.icon}</View>
                <Typography variant="body" style={styles.featureText}>
                  {feature.text}
                </Typography>
              </View>
            ))}
          </View>

          {/* Pricing Plans */}
          <View style={styles.plansContainer}>
            {isLoadingOfferings ? (
              <View style={styles.plansLoading}>
                <ActivityIndicator size="small" color="#34C759" />
                <Text style={styles.plansLoadingText}>{tr("Carregando planos…")}</Text>
              </View>
            ) : hasOfferings && offeringPackages.length > 0 ? (
              offeringPackages.map((opt) => (
                <View key={opt.identifier}>
                  <PlanCard
                    title={opt.title}
                    price={opt.price}
                    period={opt.period}
                    discount={opt.discount}
                    isSelected={selectedPlan === opt.plan}
                    showMostPopular={opt.plan === "annual"}
                    onPress={() => handleSelectPlan(opt.plan)}
                  />
                </View>
              ))
            ) : (
              <>
                <PlanCard
                  title={tr("Annual Plan")}
                  price={getDisplayPriceBRL("annual")}
                  period="year"
                  discount={DISPLAY_ANNUAL_DISCOUNT}
                  isSelected={selectedPlan === "annual"}
                  showMostPopular={true}
                  onPress={() => handleSelectPlan("annual")}
                />
                <PlanCard
                  title={tr("Monthly Plan")}
                  price={getDisplayPriceBRL("monthly")}
                  period="month"
                  isSelected={selectedPlan === "monthly"}
                  onPress={() => handleSelectPlan("monthly")}
                />
              </>
            )}
          </View>

          {purchaseError ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{purchaseError}</Text>
            </View>
          ) : null}

          {/* CTA Button */}
          <Button
            title={hasOfferings ? tr("Start My 7-Day Free Trial") : tr("Continuar")}
            onPress={handleStartTrial}
            variant="cta"
            style={styles.ctaButton}
            disabled={isPurchasing}
          />

          {hasOfferings ? (
            <TouchableOpacity
              style={styles.restoreButton}
              onPress={handleRestore}
              disabled={isPurchasing}
              activeOpacity={0.7}
            >
              <Typography style={styles.restoreText}>{tr("Restaurar compras")}</Typography>
            </TouchableOpacity>
          ) : null}

          {/* Footer Legal Links */}
          <View style={styles.footer}>
            <Typography style={styles.footerText}>
              7 dias grátis, depois R$ 69,90/ano. Cancele quando quiser.
            </Typography>
            <View style={styles.legalLinks}>
              <TouchableOpacity onPress={openTerms} activeOpacity={0.7}>
                <Typography style={styles.legalLink}>{tr("Terms")}</Typography>
              </TouchableOpacity>
              <Typography style={styles.legalSeparator}> & </Typography>
              <TouchableOpacity onPress={openPrivacy} activeOpacity={0.7}>
                <Typography style={styles.legalLink}>{tr("Privacy Policy")}</Typography>
              </TouchableOpacity>
              <Typography style={styles.legalSeparator}>.</Typography>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: 60,
    paddingBottom: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 24,
    backgroundColor: "#34C759",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  title: {
    width: 272.6,
    height: 72,
    fontFamily: "Inter",
    fontWeight: "700",
    fontSize: 30,
    lineHeight: 36,
    color: "#1C1C1E",
    textAlign: "center",
    marginBottom: 16,
  },
  description: {
    // width: 335.06,
    height: 48,
    fontFamily: "Inter",
    fontWeight: "400",
    fontSize: 16,
    lineHeight: 24,
    color: "#8A8A8E",
    textAlign: "center",
    marginBottom: 32,
  },
  featuresContainer: {
    width: "100%",
    gap: 16,
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  featureIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 9999,
    backgroundColor: "#EAFBF1",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
  },
  featureText: {
    flex: 1,
    fontFamily: "Inter",
    fontWeight: "500",
    fontSize: 16,
    lineHeight: 24,
    color: "#1C1C1E",
  },
  plansContainer: {
    marginTop: 32,
    marginBottom: 24,
  },
  plansLoading: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 24,
    gap: 8,
  },
  plansLoadingText: {
    fontFamily: "Inter",
    fontSize: 14,
    color: "#8A8A8E",
  },
  errorBox: {
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FEE2E2",
    borderRadius: 12,
  },
  errorText: {
    fontFamily: "Inter",
    fontSize: 14,
    color: "#DC2626",
    textAlign: "center",
  },
  ctaButton: {
    marginBottom: 16,
  },
  restoreButton: {
    marginBottom: 8,
    alignItems: "center",
  },
  restoreText: {
    fontFamily: "Inter",
    fontSize: 14,
    color: "#8A8A8E",
    textDecorationLine: "underline",
  },
  footer: {
    // width: 345,
    flexDirection: "column",
    alignItems: "center",
    marginTop: 8,
  },
  footerText: {
    fontFamily: "Inter",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#1C1C1E",
    textAlign: "center",
    marginBottom: 8,
  },
  legalLinks: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  legalLink: {
    fontFamily: "Inter",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#1C1C1E",
    textDecorationLine: "underline",
  },
  legalSeparator: {
    fontFamily: "Inter",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#1C1C1E",
  },
  successOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  successCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    paddingVertical: 40,
    paddingHorizontal: 32,
    alignItems: "center",
    minWidth: 280,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  successCheckWrap: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "#D1FAE5",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  successEmoji: {
    fontSize: 44,
    color: "#059669",
    fontWeight: "700",
  },
  successTitle: {
    fontFamily: "Inter",
    fontWeight: "700",
    fontSize: 24,
    color: "#1C1C1E",
    marginBottom: 8,
    textAlign: "center",
  },
  successSubtitle: {
    fontFamily: "Inter",
    fontWeight: "500",
    fontSize: 18,
    color: "#34C759",
    marginBottom: 12,
    textAlign: "center",
  },
  successMessage: {
    fontFamily: "Inter",
    fontWeight: "400",
    fontSize: 15,
    color: "#6B7280",
    textAlign: "center",
    lineHeight: 22,
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  successHint: {
    fontFamily: "Inter",
    fontWeight: "400",
    fontSize: 14,
    color: "#8A8A8E",
    textAlign: "center",
  },
});
