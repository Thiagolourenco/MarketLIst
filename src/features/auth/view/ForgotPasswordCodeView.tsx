import { useToast } from "@/core/context/ToastContext";
import { useI18n } from "@/src/core/i18n";
import { Button, Typography } from "@/src/core/ui";
import { BackArrowIcon } from "@/src/core/ui/icons";
import { router, useLocalSearchParams } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthVM } from "../view-model/useAuthVM";

const CODE_LENGTH = 8;
const RESEND_COOLDOWN_SEC = 60;

export function ForgotPasswordCodeView() {
  const { height } = useWindowDimensions();
  const params = useLocalSearchParams<{ email?: string | string[] }>();
  const rawEmail = params.email;
  const email = (() => {
    try {
      const str = typeof rawEmail === "string" ? rawEmail : Array.isArray(rawEmail) ? rawEmail[0] : "";
      return str ? decodeURIComponent(String(str)).trim() : "";
    } catch {
      return typeof rawEmail === "string" ? rawEmail.trim() : "";
    }
  })();
  const [code, setCode] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);
  const inputRef = useRef<TextInput>(null);
  const { verifyOtpRecovery, requestPasswordReset, isLoading, error } = useAuthVM();
  const toast = useToast();
  const { t } = useI18n();

  useEffect(() => {
    if (email && email.includes("@")) {
      console.log("[ForgotPasswordCode] Tela de validação aberta para email:", email);
    } else if (rawEmail !== undefined) {
      console.log("[ForgotPasswordCode] Email ausente ou inválido, redirecionando. rawEmail:", rawEmail);
    }
  }, [email, rawEmail]);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => setResendCooldown((s) => (s <= 1 ? 0 : s - 1)), 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const handleCodeChange = (text: string) => {
    setCode(text.replace(/\D/g, "").slice(0, CODE_LENGTH));
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || isLoading) return;
    const result = await requestPasswordReset(email);
    if (result.success) {
      toast.success(t("auth.forgotPassword.codeSentSuccess"));
      setResendCooldown(RESEND_COOLDOWN_SEC);
    } else if (result.error) {
      toast.error(result.error);
    }
  };

  const handleSubmit = async () => {
    if (code.length !== CODE_LENGTH) return;
    console.log("[ForgotPasswordCode] Validando código para:", email);
    const result = await verifyOtpRecovery(email, code);
    if (result.success) {
      console.log("[ForgotPasswordCode] Código válido, navegando para reset-password");
      toast.success(t("auth.forgotPasswordCode.codeValidatedSuccess"));
      router.replace("/(auth)/reset-password");
    } else {
      console.log("[ForgotPasswordCode] Validação falhou:", result.error);
      if (result.error) toast.error(result.error);
    }
  };

  if (!email || !email.includes("@")) {
    router.replace("/(auth)/forgot-password");
    return null;
  }

  const digits = code.split("");
  const canVerify = code.length === CODE_LENGTH;

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.headerBackButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <BackArrowIcon width={24} height={24} color="#1F2937" />
        </TouchableOpacity>
      </View>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { minHeight: height - 140, justifyContent: "center" },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Typography variant="title" style={styles.title}>
              {t("auth.forgotPasswordCode.title")}
            </Typography>
            <Typography variant="description" style={styles.subtitle}>
              {t("auth.forgotPasswordCode.subtitle")}
            </Typography>

            <TouchableOpacity
              style={styles.codeContainer}
              onPress={() => inputRef.current?.focus()}
              activeOpacity={1}
            >
              <View style={styles.codeRow}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.codeBox,
                      digits[i] !== undefined && styles.codeBoxFilled,
                      error ? styles.codeBoxError : null,
                    ]}
                  >
                    <Typography
                      variant="body"
                      style={[styles.codeDigit, !digits[i] && styles.codeDigitPlaceholder]}
                    >
                      {digits[i] ?? ""}
                    </Typography>
                  </View>
                ))}
              </View>
              <View style={[styles.codeRow, styles.codeRowSecond]}>
                {Array.from({ length: 4 }).map((_, i) => (
                  <View
                    key={i}
                    style={[
                      styles.codeBox,
                      digits[i + 4] !== undefined && styles.codeBoxFilled,
                      error ? styles.codeBoxError : null,
                    ]}
                  >
                    <Typography
                      variant="body"
                      style={[
                        styles.codeDigit,
                        !digits[i + 4] && styles.codeDigitPlaceholder,
                      ]}
                    >
                      {digits[i + 4] ?? ""}
                    </Typography>
                  </View>
                ))}
              </View>
            </TouchableOpacity>
            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={handleCodeChange}
              keyboardType="number-pad"
              maxLength={CODE_LENGTH}
              autoFocus
              style={styles.hiddenInput}
              accessibilityLabel={t("auth.forgotPasswordCode.accessibilityLabel")}
            />
            {error ? (
              <Typography variant="caption" style={styles.errorText}>
                {error}
              </Typography>
            ) : null}

            <View style={styles.resendRow}>
              <Typography variant="caption" style={styles.resendLabel}>
                {t("auth.forgotPasswordCode.notReceivedCode")}{" "}
              </Typography>
              <TouchableOpacity
                onPress={handleResend}
                disabled={resendCooldown > 0 || isLoading}
                activeOpacity={0.7}
              >
                <Typography
                  variant="caption"
                  style={[
                    styles.resendLink,
                    (resendCooldown > 0 || isLoading) && styles.resendLinkDisabled,
                  ]}
                >
                  {resendCooldown > 0
                    ? t("auth.forgotPasswordCode.resendIn", { seconds: resendCooldown })
                    : t("auth.forgotPasswordCode.resend")}
                </Typography>
              </TouchableOpacity>
            </View>

            <Button
              title={t("auth.forgotPasswordCode.validate")}
              onPress={handleSubmit}
              disabled={!canVerify || isLoading}
              activeIndicator={isLoading}
              style={[styles.submitButton, !canVerify && styles.submitButtonDisabled]}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const boxSize = 52;
const boxGap = 10;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,
    minHeight: 48,
    backgroundColor: "#FAFAF9",
  },
  headerBackButton: {
    padding: 8,
  },
  title: {
    marginBottom: 8,
    textAlign: "center",
    alignSelf: "stretch",
  },
  subtitle: {
    marginBottom: 32,
    textAlign: "center",
    color: "#6B7280",
    alignSelf: "stretch",
    paddingHorizontal: 8,
  },
  codeContainer: {
    marginBottom: 8,
    alignItems: "center",
  },
  codeRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: boxGap,
  },
  codeRowSecond: {
    marginTop: boxGap,
  },
  codeBox: {
    width: boxSize,
    height: boxSize,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  codeBoxFilled: {
    borderColor: "#34C759",
    backgroundColor: "#F0FDF4",
  },
  codeBoxError: {
    borderColor: "#FF3B30",
  },
  codeDigit: {
    fontSize: 22,
    fontWeight: "700",
    color: "#1F2937",
  },
  codeDigitPlaceholder: {
    color: "#9CA3AF",
  },
  hiddenInput: {
    position: "absolute",
    width: 1,
    height: 1,
    opacity: 0,
  },
  errorText: {
    color: "#FF3B30",
    marginBottom: 16,
    textAlign: "center",
  },
  resendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 24,
    flexWrap: "wrap",
  },
  resendLabel: {
    color: "#6B7280",
  },
  resendLink: {
    color: "#34C759",
    fontWeight: "600",
    textDecorationLine: "underline",
  },
  resendLinkDisabled: {
    color: "#9CA3AF",
  },
  submitButton: {
    width: "100%",
    marginBottom: 24,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
});
