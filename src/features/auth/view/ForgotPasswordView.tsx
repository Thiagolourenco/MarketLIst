import { useToast } from "@/core/context/ToastContext";
import { useI18n } from "@/src/core/i18n";
import { Button, Input, Typography } from "@/src/core/ui";
import { EmailIcon } from "@/src/core/ui/icons";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuthVM } from "../view-model/useAuthVM";

export function ForgotPasswordView() {
  const { height } = useWindowDimensions();
  const [email, setEmail] = useState("");
  const { requestPasswordReset, isLoading, error } = useAuthVM();
  const toast = useToast();
  const { t } = useI18n();

  const handleSubmit = async () => {
    const normalizedEmail = email.trim().toLowerCase();
    console.log("[ForgotPassword] Enviando código para:", normalizedEmail);
    const result = await requestPasswordReset(email);
    if (result.success) {
      console.log("[ForgotPassword] Código enviado com sucesso, navegando para tela de validação em 300ms");
      toast.success(t("auth.forgotPassword.codeSentSuccess"));
      setTimeout(() => {
        const href = `/(auth)/forgot-password-code?email=${encodeURIComponent(normalizedEmail)}` as const;
        console.log("[ForgotPassword] Navegando para:", href);
        router.push(href);
      }, 300);
    } else {
      console.log("[ForgotPassword] Falha ao enviar código:", result.error);
      if (result.error) toast.error(result.error);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardContainer}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            { minHeight: height - 100 },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Typography variant="title" style={styles.title}>
              {t("auth.forgotPassword.title")}
            </Typography>
            <Typography variant="description" style={styles.subtitle}>
              {t("auth.forgotPassword.subtitle")}
            </Typography>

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
                error={
                  error?.toLowerCase().includes("email") ? error : undefined
                }
              />
            </View>

            <Button
              title={t("auth.forgotPassword.sendCode")}
              onPress={handleSubmit}
              disabled={isLoading || !email}
              activeIndicator={isLoading}
              style={styles.submitButton}
            />

            <View style={styles.signInContainer}>
              <Typography variant="caption" style={styles.signInText}>
                {t("auth.forgotPassword.rememberedPassword")}{" "}
              </Typography>
              <TouchableOpacity
                onPress={() => router.back()}
                activeOpacity={0.7}
              >
                <Typography variant="caption" style={styles.signInLink}>
                  {t("auth.forgotPassword.backToSignIn")}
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
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 32,
    paddingVertical: 24,
  },
  title: {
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
  submitButton: {
    width: "100%",
    marginBottom: 24,
  },
  signInContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  signInText: {
    color: "#6B7280",
  },
  signInLink: {
    color: "#34C759",
    fontWeight: "600",
  },
});
