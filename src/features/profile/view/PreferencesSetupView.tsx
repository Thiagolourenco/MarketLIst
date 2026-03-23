import { logPreferencesCompleted } from "@/src/core/analytics";
import { useI18n } from "@/src/core/i18n";
import { Button } from "@/src/core/ui";
import { FOOD_PREFERENCES_CATALOG } from "@/src/features/profile/data/foodPreferencesCatalog";
import { usePreferencesVM } from "@/src/features/profile/view-model/usePreferencesVM";
import { router } from "expo-router";
import React, { useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function PreferencesSetupView() {
  const { tr, t } = useI18n();
  const { savePreferences, isLoading, isSaving, maxPreferences, error } = usePreferencesVM();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) return prev.filter((p) => p !== id);
      if (prev.length >= maxPreferences) return prev;
      return [...prev, id];
    });
    setSaveError(null);
  };

  const handleContinue = async () => {
    setSaveError(null);
    if (selectedIds.length > 0) {
      const items = selectedIds
        .map((id) => FOOD_PREFERENCES_CATALOG.find((p) => p.id === id))
        .filter(Boolean) as { id: string; label: string; color: string; bgColor: string }[];
      const ok = await savePreferences(items);
      if (!ok) {
        setSaveError(tr("Não foi possível salvar. Verifique a conexão e tente novamente."));
        return;
      }
    }
    logPreferencesCompleted("setup");
    router.replace("/(app)/home");
  };

  const handleSkip = () => {
    setSaveError(null);
    router.replace("/(app)/home");
  };

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#34C759" />
        <Text style={styles.loadingText}>{tr("Carregando…")}</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.emoji}>🥗</Text>
        <Text style={styles.title}>{tr("Qual seu estilo de alimentação?")}</Text>
        <Text style={styles.description}>
          {tr("Selecione suas preferências alimentares para que a IA monte planos semanais sob medida para você. Você pode alterar isso a qualquer momento nas Configurações.")}
        </Text>

        <View style={styles.chipsGrid}>
          {FOOD_PREFERENCES_CATALOG.map((pref) => {
            const isSelected = selectedIds.includes(pref.id);
            return (
              <TouchableOpacity
                key={pref.id}
                style={[
                  styles.chip,
                  isSelected
                    ? {
                        backgroundColor: pref.bgColor,
                        borderColor: pref.color,
                        borderWidth: 2,
                      }
                    : styles.chipUnselected,
                ]}
                onPress={() => handleToggle(pref.id)}
                activeOpacity={0.75}
              >
                <Text
                  style={[
                    styles.chipText,
                    { color: isSelected ? pref.color : "#6B7280" },
                  ]}
                >
                  {t(pref.labelKey)}
                </Text>
                {isSelected && (
                  <Text style={[styles.chipCheck, { color: pref.color }]}>
                    {" "}✓
                  </Text>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        {selectedIds.length > 0 ? (
          <Text style={styles.hint}>
            {selectedIds.length} / {maxPreferences} {tr("preferências selecionadas")}
          </Text>
        ) : (
          <Text style={styles.hint}>
            {tr("Você pode pular e configurar depois em Configurações.")}
          </Text>
        )}

        {saveError ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorText}>{saveError}</Text>
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button
          title="Continuar"
          onPress={handleContinue}
          variant="primary"
          disabled={isSaving}
        />
        <View style={styles.skipWrapper}>
          <Button title="Pular" onPress={handleSkip} variant="skip" />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FAFAF9",
  },
  loadingText: {
    fontFamily: "Liberation Sans",
    fontSize: 14,
    color: "#6B7280",
    marginTop: 12,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 28,
    paddingTop: 24,
    alignItems: "center",
  },
  emoji: {
    fontSize: 52,
    marginBottom: 16,
  },
  title: {
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 24,
    lineHeight: 30,
    color: "#1F2937",
    textAlign: "center",
    marginBottom: 12,
  },
  description: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 22,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 28,
    paddingHorizontal: 4,
  },
  chipsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "center",
    width: "100%",
    marginBottom: 20,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
  },
  chipUnselected: {
    backgroundColor: "#F3F4F6",
    borderColor: "#E5E7EB",
    borderWidth: 1.5,
  },
  chipText: {
    fontFamily: "Liberation Sans",
    fontWeight: "600",
    fontSize: 14,
  },
  chipCheck: {
    fontFamily: "Liberation Sans",
    fontWeight: "700",
    fontSize: 14,
  },
  hint: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: 18,
  },
  footer: {
    paddingHorizontal: 32,
    paddingBottom: 32,
    backgroundColor: "#FFFFFF",
  },
  skipWrapper: {
    marginTop: 16,
    alignItems: "center",
  },
  errorBox: {
    marginTop: 16,
    padding: 12,
    backgroundColor: "#FEE2E2",
    borderRadius: 12,
    alignSelf: "stretch",
  },
  errorText: {
    fontFamily: "Liberation Sans",
    fontSize: 14,
    color: "#DC2626",
    textAlign: "center",
  },
});
