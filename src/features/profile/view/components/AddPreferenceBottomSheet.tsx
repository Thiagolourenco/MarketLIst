import { BottomSheet } from "@/src/core/ui/BottomSheet";
import { useI18n } from "@/src/core/i18n";
import type { TranslationKey } from "@/src/core/i18n/translations";
import { FOOD_PREFERENCES_CATALOG } from "../../data/foodPreferencesCatalog";
import React from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

export interface FoodPreferenceItem {
  id: string;
  label: string;
  labelKey: TranslationKey;
  color: string;
  bgColor: string;
}

interface AddPreferenceBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  selectedIds: string[];
  onSelect: (preference: FoodPreferenceItem) => void;
}

export function AddPreferenceBottomSheet({
  visible,
  onClose,
  selectedIds,
  onSelect,
}: AddPreferenceBottomSheetProps) {
  const { tr, t } = useI18n();
  const available = FOOD_PREFERENCES_CATALOG.filter(
    (p) => !selectedIds.includes(p.id),
  );

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      snapPoints={[Math.min(SCREEN_HEIGHT * 0.5, 400)]}
    >
      <View style={styles.content}>
        <Text style={styles.title}>{tr("Adicionar preferência")}</Text>
        <Text style={styles.subtitle}>
          {tr("Escolha uma preferência para influenciar os pratos gerados na IA")}
        </Text>

        {available.length === 0 ? (
          <Text style={styles.emptyText}>
            {tr("Você já selecionou todas as preferências disponíveis.")}
          </Text>
        ) : (
          <FlatList
            data={available}
            keyExtractor={(item) => item.id}
            numColumns={2}
            columnWrapperStyle={styles.row}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[styles.tag, { backgroundColor: item.bgColor }]}
                onPress={() => {
                  onSelect(item);
                  onClose();
                }}
                activeOpacity={0.7}
              >
                <Text style={[styles.tagText, { color: item.color }]}>
                  {t(item.labelKey)}
                </Text>
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 24,
    paddingBottom: 32,
  },
  title: {
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 20,
    lineHeight: 28,
    color: "#1F2937",
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
    marginBottom: 24,
  },
  emptyText: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#9CA3AF",
    textAlign: "center",
    paddingVertical: 24,
  },
  listContent: {
    paddingBottom: 16,
  },
  row: {
    gap: 12,
    marginBottom: 12,
  },
  tag: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    alignItems: "center",
  },
  tagText: {
    fontFamily: "Liberation Sans",
    fontWeight: "500",
    fontSize: 14,
    lineHeight: 20,
  },
});
