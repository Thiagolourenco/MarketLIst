import { useI18n } from "@/src/core/i18n";
import { GroceryListCard } from "@/src/shared/components";
import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

interface GroceryList {
  id: string;
  title: string;
  subtitle: string;
  status: "active" | "done";
  progress: number;
  total: number;
}

interface GroceryListsSectionProps {
  lists?: GroceryList[];
  onViewAll?: () => void;
  onListPress?: (listId: string) => void;
}

export function GroceryListsSection({
  lists = [],
  onViewAll,
  onListPress,
}: GroceryListsSectionProps) {
  const { t } = useI18n();
  const hasLists = lists.length > 0;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t("lists.section.title")}</Text>
        {hasLists ? (
          <TouchableOpacity onPress={onViewAll} activeOpacity={0.7}>
            <Text style={styles.viewAllButton}>
              {t("lists.section.viewAll")}
            </Text>
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.listsContainer}>
        {hasLists ? (
          lists.map((list) => (
            <GroceryListCard
              key={list.id}
              title={list.title}
              subtitle={list.subtitle}
              status={list.status}
              progress={list.progress}
              total={list.total}
              onPress={() => onListPress?.(list.id)}
            />
          ))
        ) : (
          <Text style={styles.emptyText}>{t("lists.section.empty")}</Text>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginTop: 32,
    paddingHorizontal: 24,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  title: {
    fontFamily: "Liberation Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 18,
    lineHeight: 28,
    color: "#1F2925",
    flexShrink: 1,
  },
  viewAllButton: {
    width: 41.81,
    height: 16,
    fontFamily: "Liberation Sans",
    fontStyle: "normal",
    fontWeight: "500",
    fontSize: 12,
    lineHeight: 16,
    textAlign: "center",
    color: "#5A756E",
  },
  listsContainer: {
    gap: 12,
  },
  emptyText: {
    color: "#6B7280",
    fontSize: 14,
    lineHeight: 20,
  },
});
