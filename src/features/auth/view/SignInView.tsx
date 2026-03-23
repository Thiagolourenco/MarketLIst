import { useToast } from "@/core/context/ToastContext";
import { supabase } from "@/core/lib/supabase";
import { useI18n } from "@/src/core/i18n";
import { logSignIn } from "@/src/core/analytics";
import {
  configureRevenueCat,
  getCustomerInfo,
  hasActiveEntitlement,
  identifyRevenueCatUser,
} from "@/src/features/subscriptions/data/revenueCatService";
import { Button, Input, Typography } from "@/src/core/ui";
import {
  AppleIcon,
  ChefHatIcon,
  EmailIcon,
  EyeIcon,
  GoogleIcon,
  LockIcon,
} from "@/src/core/ui/icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthVM } from "../view-model/useAuthVM";

export function SignInView() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isResolvingAccess, setIsResolvingAccess] = useState(false);
  const { signIn, isLoading, error } = useAuthVM();
  const toast = useToast();
  const { t } = useI18n();

  const handleSignIn = async () => {
    const result = await signIn(email, password);
    if (result.success) {
      logSignIn("email");
      toast.success(t("auth.signIn.success"));
      setIsResolvingAccess(true);
      try {
        const { data } = await supabase.auth.getSession();
        const userId = data.session?.user?.id ?? null;

        if (!userId) {
          router.replace("/(app)/paywall");
          return;
        }

        const configured = await configureRevenueCat();
        if (!configured) {
          router.replace("/(app)/paywall");
          return;
        }

        await identifyRevenueCatUser(userId);
        const customerInfo = await getCustomerInfo();
        const hasSubscription = hasActiveEntitlement(customerInfo);

        router.replace(hasSubscription ? "/(app)/home" : "/(app)/paywall");
      } catch (e) {
        console.warn("[SignIn] post-login subscription gate error:", e);
        router.replace("/(app)/paywall");
      } finally {
        setIsResolvingAccess(false);
      }
    } else if (result.error) {
      console.log("result.error", result.error);
      toast.error(result.error);
    }
  };

  if (isResolvingAccess) {
    return (
      <SafeAreaView style={styles.loadingGateContainer} edges={["top", "bottom"]}>
        <View style={styles.loadingGateContent}>
          <ActivityIndicator size="large" color="#FFFFFF" style={styles.loadingGateSpinner} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
          {/* Chef Hat Icon */}
          <View style={styles.iconContainer}>
            <View style={styles.iconWrapper}>
              <ChefHatIcon width={32} height={32} color="#22C55E" />
            </View>
          </View>

          {/* Welcome Message */}
          <Typography variant="title" style={styles.welcomeTitle}>
            {t("auth.signIn.welcomeTitle")}
          </Typography>
          <Typography variant="description" style={styles.subtitle}>
            {t("auth.signIn.subtitle")}
          </Typography>

          {/* Input Fields */}
          <View style={styles.inputsContainer}>
            <Input
              label={t("auth.signIn.emailLabel")}
              placeholder="hello@example.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoComplete="email"
              leftIcon={<EmailIcon />}
              error={error?.toLowerCase().includes("email") ? error : undefined}
            />

            <Input
              label={t("auth.signIn.passwordLabel")}
              placeholder={t("auth.signIn.passwordPlaceholder")}
              value={password}
              onChangeText={setPassword}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoComplete="password"
              leftIcon={<LockIcon />}
              rightIcon={<EyeIcon />}
              onRightIconPress={() => setShowPassword(!showPassword)}
              error={
                error?.toLowerCase().includes("senha") ||
                error?.toLowerCase().includes("password")
                  ? error
                  : undefined
              }
            />

            {/* Forgot Password Link */}
            <TouchableOpacity
              style={styles.forgotPasswordContainer}
              onPress={() => router.push("/(auth)/forgot-password")}
              activeOpacity={0.7}
            >
              <Typography variant="caption" style={styles.forgotPassword}>
                {t("auth.signIn.forgotPassword")}
              </Typography>
            </TouchableOpacity>
          </View>

          {/* Log In Button */}
          <Button
            title={t("auth.signIn.loginButton")}
            onPress={handleSignIn}
            disabled={isLoading || !email || !password}
            activeIndicator={isLoading}
            style={styles.loginButton}
          />

          {/* Social Login Section */}
          <View style={styles.socialSection}>
            <View style={styles.orContainer}>
              <View style={styles.orLine} />
              <Typography variant="caption" style={styles.orText}>
                {t("auth.signIn.orContinueWith")}
              </Typography>
              <View style={styles.orLine} />
            </View>
            <View style={styles.socialButtons}>
              <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
                <GoogleIcon width={20} height={21} />
                <Typography variant="body" style={styles.socialButtonLabel}>
                  Google
                </Typography>
              </TouchableOpacity>
              <TouchableOpacity style={styles.socialButton} activeOpacity={0.7}>
                <AppleIcon width={20} height={25} />
                <Typography variant="body" style={styles.socialButtonLabel}>
                  Apple
                </Typography>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sign Up Link */}
          <View style={styles.signUpContainer}>
            <Typography variant="caption" style={styles.signUpText}>
              {t("auth.signIn.noAccount")}{" "}
            </Typography>
            <TouchableOpacity
              onPress={() => router.push("/(auth)/sign-up")}
              activeOpacity={0.7}
            >
              <Typography variant="caption" style={styles.signUpLink}>
                {t("auth.signIn.signUp")}
              </Typography>
            </TouchableOpacity>
          </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  loadingGateContainer: {
    flex: 1,
    backgroundColor: "#22c55e",
  },
  loadingGateContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 24,
  },
  loadingGateSpinner: {
    marginBottom: 14,
  },
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 32,
    paddingTop: Platform.OS === "android" ? 28 : 44,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: "flex-start",
    marginBottom: 20,
    padding: 8,
  },
  backArrow: {
    fontSize: 24,
    color: "#6B7280",
  },
  iconContainer: {
    marginBottom: 24,
  },
  iconWrapper: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: "#F0FDF4",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 0,
  },
  welcomeTitle: {
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    marginBottom: 32,
    textAlign: "center",
    color: "#6B7280",
  },
  inputsContainer: {
    width: "100%",
    marginBottom: 24,
  },
  forgotPasswordContainer: {
    alignSelf: "flex-end",
    marginTop: -8,
    marginBottom: 8,
  },
  forgotPassword: {
    color: "#34C759",
    fontSize: 14,
  },
  loginButton: {
    width: "100%",
    marginBottom: 24,
  },
  socialSection: {
    width: "100%",
    marginBottom: 32,
  },
  orContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
    width: "100%",
  },
  orLine: {
    flex: 1,
    height: 1,
    backgroundColor: "#E5E7EB",
  },
  orText: {
    textAlign: "center",
    color: "#6B7280",
    paddingHorizontal: 12,
    fontSize: 14,
    lineHeight: 20,
  },
  socialButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  socialButton: {
    width: 156.5,
    height: 50.61,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14.06,
    paddingHorizontal: 40.69,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    gap: 8,
  },
  socialButtonLabel: {
    fontSize: 14,
    lineHeight: 20,
    color: "#374151",
    fontWeight: "500",
    fontFamily: "Nimbus Sans",
    textAlign: "center",
  },
  signUpContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  signUpText: {
    color: "#6B7280",
  },
  signUpLink: {
    color: "#34C759",
    fontWeight: "600",
  },
});
