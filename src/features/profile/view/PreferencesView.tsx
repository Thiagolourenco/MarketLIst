import { AddPreferenceBottomSheet } from "./components/AddPreferenceBottomSheet";
import { useI18n } from "@/src/core/i18n";
import { getFoodPreferenceOptionById } from "@/src/features/profile/data/foodPreferencesCatalog";
import type { FoodPreferenceItem } from "../view-model/usePreferencesVM";
import { BackArrowIcon } from "@/src/core/ui/icons";
import * as Haptics from "expo-haptics";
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

interface PreferencesViewProps {
  preferences: FoodPreferenceItem[];
  isLoading: boolean;
  isSaving?: boolean;
  error: string | null;
  maxPreferences: number;
  onAdd: (item: FoodPreferenceItem) => Promise<boolean>;
  onRemove: (id: string) => Promise<boolean>;
}

export function PreferencesView({
  preferences,
  isLoading,
  isSaving = false,
  error,
  maxPreferences,
  onAdd,
  onRemove,
}: PreferencesViewProps) {
  const { tr, t } = useI18n();
  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);

  const handleAdd = async (item: FoodPreferenceItem) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const ok = await onAdd(item);
    if (ok) setIsBottomSheetVisible(false);
  };

  const handleRemove = async (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    await onRemove(id);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <BackArrowIcon width={24} height={24} color="#1F2925" />
          </TouchableOpacity>
          <Text style={styles.title}>{tr("Food Preferences")}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.description}>
            {tr("Suas preferências influenciam os pratos gerados pela IA ao criar planos semanais.")}
          </Text>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {isLoading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#34C759" />
              <Text style={styles.loadingText}>{tr("Carregando preferências…")}</Text>
            </View>
          ) : (
            <>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{tr("Suas preferências")}</Text>
                <Text style={styles.sectionSubtitle}>
                  {preferences.length} / {maxPreferences} {tr("selected")}
                </Text>
              </View>

              <View style={styles.tagsContainer}>
                {preferences.map((pref) => {
                  const catalogOption = getFoodPreferenceOptionById(pref.id);
                  const translatedLabel = catalogOption
                    ? t(catalogOption.labelKey)
                    : pref.label;
                  return (
                  <View
                    key={pref.id}
                    style={[styles.tag, { backgroundColor: pref.bgColor }]}
                  >
                    <Text
                      style={[styles.tagText, { color: pref.color }]}
                      numberOfLines={1}
                    >
                      {translatedLabel}
                    </Text>
                    <TouchableOpacity
                      onPress={() => handleRemove(pref.id)}
                      style={styles.removeButton}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      disabled={isSaving}
                    >
                      <Text style={[styles.removeText, { color: pref.color }]}>
                        ×
                      </Text>
                    </TouchableOpacity>
                  </View>
                  );
                })}

                {preferences.length < maxPreferences && (
                  <TouchableOpacity
                    style={styles.addButton}
                    onPress={() => setIsBottomSheetVisible(true)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.addButtonText}>+</Text>
                    <Text style={styles.addButtonLabel}>{tr("Adicionar")}</Text>
                  </TouchableOpacity>
                )}
              </View>

              {preferences.length === 0 && !isLoading && (
                <Text style={styles.emptyHint}>
                  {tr('Toque em "Adicionar" para escolher preferências como Vegetariano, Low Carb, Budget Friendly e outras.')}
                </Text>
              )}
            </>
          )}
        </ScrollView>
      </SafeAreaView>

      <AddPreferenceBottomSheet
        visible={isBottomSheetVisible}
        onClose={() => setIsBottomSheetVisible(false)}
        selectedIds={preferences.map((p) => p.id)}
        onSelect={handleAdd}
      />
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
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    flex: 1,
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 18,
    lineHeight: 24,
    color: "#1F2937",
    textAlign: "center",
  },
  headerSpacer: {
    width: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 48,
  },
  description: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
    marginBottom: 24,
  },
  errorBox: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: "#FEE2E2",
    marginBottom: 16,
  },
  errorText: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    color: "#DC2626",
  },
  loadingBox: {
    alignItems: "center",
    paddingVertical: 48,
  },
  loadingText: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    color: "#6B7280",
    marginTop: 12,
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 14,
    lineHeight: 20,
    color: "#1F2937",
  },
  sectionSubtitle: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 12,
    lineHeight: 16,
    color: "#6B7280",
    marginTop: 4,
  },
  tagsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  tag: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 16,
    paddingRight: 8,
    paddingVertical: 10,
    borderRadius: 20,
  },
  tagText: {
    fontFamily: "Liberation Sans",
    fontWeight: "500",
    fontSize: 14,
    lineHeight: 20,
    marginRight: 4,
  },
  removeButton: {
    padding: 4,
  },
  removeText: {
    fontFamily: "Liberation Sans",
    fontWeight: "600",
    fontSize: 18,
    lineHeight: 22,
  },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: "#D1D5DB",
  },
  addButtonText: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 18,
    color: "#6B7280",
    marginRight: 6,
  },
  addButtonLabel: {
    fontFamily: "Liberation Sans",
    fontWeight: "500",
    fontSize: 14,
    color: "#6B7280",
  },
  emptyHint: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#9CA3AF",
    marginTop: 24,
    paddingHorizontal: 8,
  },
});
