import { formatCreatedAt } from "@/src/shared/utils/format";
import { ScrollView, StyleSheet, View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { GroceryListCard } from "@/src/shared/components";
import { useHomeVM } from "../view-model/useHomeVM";
import { useI18n } from "@/src/core/i18n";

export function ListsScreenView() {
  const { tr } = useI18n();
  const { lists, isLoading, error } = useHomeVM();

  const handleListPress = (listId: string) => {
    router.push(`/(app)/list/${listId}`);
  };

  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      <View style={styles.header}>
        <Text style={styles.title}>{tr("Grocery Lists")}</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.listsContainer}>
          {isLoading ? (
            <Text style={styles.stateText}>{tr("Carregando listas...")}</Text>
          ) : error ? (
            <Text style={styles.stateText}>{tr("Erro ao carregar:")} {error}</Text>
          ) : lists.length === 0 ? (
            <Text style={styles.stateText}>{tr("Nenhuma lista criada ainda.")}</Text>
          ) : (
            lists.map((list) => (
              <GroceryListCard
                key={list.id}
                title={list.name}
                subtitle={formatCreatedAt(list.createdAt)}
                status={(list.status === "done" ? "done" : "active") as "active" | "done"}
                progress={list.checkedItems}
                total={list.totalItems}
                onPress={() => handleListPress(list.id)}
              />
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  title: {
    fontFamily: "Liberation Sans",
    fontStyle: "normal",
    fontWeight: "700",
    fontSize: 24,
    lineHeight: 32,
    color: "#1F2925",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingTop: 16,
    paddingBottom: 100, // Space for BottomTabBar
  },
  listsContainer: {
    paddingHorizontal: 24,
    gap: 12,
  },
  stateText: {
    color: "#6B7280",
    fontSize: 14,
    lineHeight: 20,
  },
});
