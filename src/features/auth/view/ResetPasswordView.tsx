import { useToast } from "@/core/context/ToastContext";
import { useI18n } from "@/src/core/i18n";
import { Button, Input, Typography } from "@/src/core/ui";
import { EyeIcon, LockIcon } from "@/src/core/ui/icons";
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

export function ResetPasswordView() {
  const { height } = useWindowDimensions();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const { updatePassword, signOut, isLoading, error } = useAuthVM();
  const toast = useToast();
  const { t } = useI18n();

  const matchError =
    password && confirmPassword && password !== confirmPassword
      ? t("auth.resetPassword.passwordsDoNotMatch")
      : undefined;

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      toast.error(t("auth.resetPassword.passwordsDoNotMatch"));
      return;
    }
    const result = await updatePassword(password);
    if (result.success) {
      await signOut();
      toast.success(t("auth.resetPassword.success"));
      router.replace("/(auth)/sign-in");
    } else if (result.error) {
      toast.error(result.error);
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
              {t("auth.resetPassword.title")}
            </Typography>
            <Typography variant="description" style={styles.subtitle}>
              {t("auth.resetPassword.subtitle")}
            </Typography>

            <View style={styles.inputsContainer}>
              <Input
                label={t("auth.resetPassword.newPasswordLabel")}
                placeholder={t("auth.resetPassword.newPasswordPlaceholder")}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoComplete="new-password"
                leftIcon={<LockIcon />}
                rightIcon={<EyeIcon />}
                onRightIconPress={() => setShowPassword(!showPassword)}
                error={error ?? undefined}
              />
              <Input
                label={t("auth.resetPassword.confirmPasswordLabel")}
                placeholder={t("auth.resetPassword.confirmPasswordPlaceholder")}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                autoComplete="new-password"
                leftIcon={<LockIcon />}
                rightIcon={<EyeIcon />}
                onRightIconPress={() => setShowConfirm(!showConfirm)}
                error={matchError}
              />
            </View>

            <Button
              title={t("auth.resetPassword.button")}
              onPress={handleSubmit}
              disabled={
                isLoading ||
                !password ||
                !confirmPassword ||
                password !== confirmPassword ||
                password.length < 6 ||
                password.length > 8
              }
              activeIndicator={isLoading}
              style={styles.submitButton}
            />

            <View style={styles.signInContainer}>
              <Typography variant="caption" style={styles.signInText}>
                {t("auth.resetPassword.rememberedPassword")}{" "}
              </Typography>
              <TouchableOpacity
                onPress={() => router.replace("/(auth)/sign-in")}
                activeOpacity={0.7}
              >
                <Typography variant="caption" style={styles.signInLink}>
                  {t("auth.resetPassword.backToSignIn")}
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
