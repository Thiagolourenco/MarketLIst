import { BackArrowIcon, CheckGreenIcon, HistoryIcon } from "@/src/core/ui/icons";
import { useI18n } from "@/src/core/i18n";
import { formatShortDate } from "@/src/shared/utils/format";
import type { MealHistoryItem } from "../data/MealPlansRepository";
import { router } from "expo-router";
import React from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MealHistoryCard } from "./components/MealHistoryCard";

interface MealHistoryViewProps {
  meals: MealHistoryItem[];
  isLoading: boolean;
  error: string | null;
  onMealPress: (mealId: string) => void;
}

function getSubtitle(item: MealHistoryItem): string {
  const dateStr = item.completedAt
    ? formatShortDate(item.completedAt)
    : item.weekLabel;
  return `${dateStr} · ${item.dayLabel} · ${item.prepTimeMinutes} min`;
}

export function MealHistoryView({
  meals,
  isLoading,
  error,
  onMealPress,
}: MealHistoryViewProps) {
  const { tr } = useI18n();
  const renderItem = ({ item }: { item: MealHistoryItem }) => (
    <MealHistoryCard
      title={item.title}
      subtitle={getSubtitle(item)}
      imageUrl={item.imageUrl ?? undefined}
      onPress={() => onMealPress(item.id)}
    />
  );

  if (isLoading) {
    return (
      <View style={styles.container}>
        <SafeAreaView edges={["top"]} style={styles.safeArea}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() => router.back()}
              style={styles.backButton}
              activeOpacity={0.7}
            >
              <BackArrowIcon width={24} height={24} color="#1F2925" />
            </TouchableOpacity>
            <Text style={styles.title}>{tr("Meal History")}</Text>
            <View style={styles.headerSpacer} />
          </View>
          <View style={styles.loadingBox}>
            <ActivityIndicator size="large" color="#34C759" />
            <Text style={styles.loadingText}>{tr("Carregando histórico…")}</Text>
          </View>
        </SafeAreaView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => router.back()}
            style={styles.backButton}
            activeOpacity={0.7}
          >
            <BackArrowIcon width={24} height={24} color="#1F2925" />
          </TouchableOpacity>
          <Text style={styles.title}>{tr("Meal History")}</Text>
          <View style={styles.headerSpacer} />
        </View>

        <View style={styles.content}>
          <View style={styles.introCard}>
            <View style={styles.introIconRow}>
              <View style={styles.historyIconContainer}>
                <CheckGreenIcon width={22} height={22} color="#22C55E" />
              </View>
              <View style={styles.introTextContainer}>
                <Text style={styles.introTitle}>{tr("Refeições concluídas")}</Text>
                <Text style={styles.description}>
                  {tr("Refeições que você já fez. Toque para ver a receita novamente.")}
                </Text>
              </View>
            </View>
          </View>

          {error ? (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {meals.length === 0 ? (
            <View style={styles.emptyBox}>
              <View style={styles.emptyIconContainer}>
                <HistoryIcon width={40} height={40} color="#9CA3AF" />
              </View>
              <Text style={styles.emptyTitle}>{tr("Nenhuma refeição concluída")}</Text>
              <Text style={styles.emptyText}>
                {tr("Marque as refeições como feitas ao cozinhar para vê-las aqui.")}
              </Text>
            </View>
          ) : (
            <FlatList
              data={meals}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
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
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
  },
  introCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 2,
  },
  introIconRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  historyIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#DCFCE7",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 14,
  },
  introTextContainer: {
    flex: 1,
  },
  introTitle: {
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 16,
    lineHeight: 22,
    color: "#1F2937",
    marginBottom: 4,
  },
  description: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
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
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    color: "#6B7280",
    marginTop: 12,
  },
  emptyBox: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 40,
  },
  emptyIconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 20,
  },
  emptyTitle: {
    fontFamily: "Nimbus Sans",
    fontWeight: "700",
    fontSize: 18,
    color: "#1F2937",
    marginBottom: 8,
  },
  emptyText: {
    fontFamily: "Liberation Sans",
    fontWeight: "400",
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  listContent: {
    paddingBottom: 100,
  },
});
