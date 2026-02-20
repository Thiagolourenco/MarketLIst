import { router } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ListsRepository } from "../data/ListsRepository";
import {
  AddItemButton,
  CategorySection,
  GenerateMealPlanButton,
  ListHeader,
  ShoppingItem,
} from "./components";

type ListDetailsViewProps = {
  listId: string;
};

export function ListDetailsView({ listId }: ListDetailsViewProps) {
  const [repository] = useState(() => new ListsRepository());
  const [isLoading, setIsLoading] = useState(true);
  const [listName, setListName] = useState("Shopping List");
  const [categoryIdsByName, setCategoryIdsByName] = useState<Record<string, string>>({});
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemQuantity, setNewItemQuantity] = useState("");
  const [isSavingItem, setIsSavingItem] = useState(false);
  const [items, setItems] = useState<Record<string, ShoppingItem[]>>({
    ITENS: [],
  });

  useEffect(() => {
    const load = async () => {
      if (!listId) return;
      setIsLoading(true);
      try {
        const details = await repository.getListDetails(listId);
        setListName(details.name);
        const grouped: Record<string, ShoppingItem[]> = {};
        const idMap: Record<string, string> = {};
        details.categories.forEach((category) => {
          idMap[category.name] = category.id;
          grouped[category.name] = category.items.map((item) => ({
            id: item.id,
            name: item.name,
            quantity: item.quantityLabel,
            checked: item.checked,
          }));
        });
        setCategoryIdsByName(idMap);
        setItems(Object.keys(grouped).length > 0 ? grouped : { ITENS: [] });
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [listId, repository]);

  const handleItemToggle = async (category: string, itemId: string) => {
    let nextChecked = false;
    setItems((prev) => {
      const nextCategoryItems = prev[category].map((item) => {
        if (item.id === itemId) {
          nextChecked = !item.checked;
          return { ...item, checked: nextChecked };
        }
        return item;
      });
      return { ...prev, [category]: nextCategoryItems };
    });

    try {
      await repository.updateItemChecked(itemId, nextChecked);
    } catch {
      setItems((prev) => {
        const rollback = prev[category].map((item) =>
          item.id === itemId ? { ...item, checked: !nextChecked } : item,
        );
        return { ...prev, [category]: rollback };
      });
    }
  };

  const handleAddItem = () => {
    setIsAddingItem((prev) => !prev);
  };

  const handleSaveItem = async () => {
    const itemName = newItemName.trim();
    if (!itemName) return;
    setIsSavingItem(true);
    try {
      const existingCategoryNames = Object.keys(items).filter(
        (categoryName) => categoryName !== "ITENS" && categoryName !== "OUTROS",
      );
      const firstCategoryName =
        existingCategoryNames[0] ??
        (Object.keys(items).find((categoryName) => categoryName !== "ITENS") || "OUTROS");
      const categoryId = categoryIdsByName[firstCategoryName] ?? null;

      const created = await repository.addItemToList(
        listId,
        categoryId,
        itemName,
        newItemQuantity,
      );

      const targetCategoryName = categoryId ? firstCategoryName : "OUTROS";
      const nextCategoryIdMap = { ...categoryIdsByName };
      if (!categoryId) {
        nextCategoryIdMap[targetCategoryName] = created.categoryId;
        setCategoryIdsByName(nextCategoryIdMap);
      }

      setItems((prev) => {
        const categoryItems = prev[targetCategoryName] ?? [];
        return {
          ...prev,
          [targetCategoryName]: [
            ...categoryItems,
            {
              id: created.id,
              name: created.name,
              quantity: created.quantityLabel,
              checked: created.checked,
            },
          ],
        };
      });

      setNewItemName("");
      setNewItemQuantity("");
      setIsAddingItem(false);
    } finally {
      setIsSavingItem(false);
    }
  };

  const handleGenerateMealPlan = () => {
    router.push(`/(app)/week/generate?listId=${listId}`);
  };

  return (
    <View style={styles.container}>
      <SafeAreaView edges={["top"]} style={styles.safeArea}>
        <ListHeader title={listName} />
      </SafeAreaView>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#34C759" />
        </View>
      ) : (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {Object.entries(items).map(([category, categoryItems]) => (
            <CategorySection
              key={category}
              category={category}
              items={categoryItems}
              onItemToggle={handleItemToggle}
            />
          ))}

          {isAddingItem && (
            <View style={styles.addInlineContainer}>
              <TextInput
                style={styles.addItemNameInput}
                value={newItemName}
                onChangeText={setNewItemName}
                placeholder="Nome do item"
                placeholderTextColor="#9CA3AF"
              />
              <TextInput
                style={styles.addItemQtyInput}
                value={newItemQuantity}
                onChangeText={setNewItemQuantity}
                placeholder="Qtd (ex: 2 kg)"
                placeholderTextColor="#9CA3AF"
              />
              <TouchableOpacity
                style={[
                  styles.saveItemButton,
                  (!newItemName.trim() || isSavingItem) && styles.saveItemButtonDisabled,
                ]}
                onPress={handleSaveItem}
                disabled={!newItemName.trim() || isSavingItem}
                activeOpacity={0.8}
              >
                <Text style={styles.saveItemButtonText}>
                  {isSavingItem ? "Salvando..." : "Salvar item"}
                </Text>
              </TouchableOpacity>
            </View>
          )}

          <AddItemButton onPress={handleAddItem} />
        </ScrollView>
      )}
      <View style={styles.generateMealPlanButtonContainer}>
        <GenerateMealPlanButton onPress={handleGenerateMealPlan} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FAFAF9",
  },
  safeArea: {
    backgroundColor: "#FAFAF9",
  },
  scrollView: {
    flex: 1,
    flexGrow: 1,
  },
  scrollContent: {
    paddingTop: 8,
    paddingBottom: 100, // Space for BottomTabBar
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  addInlineContainer: {
    marginHorizontal: 24,
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    backgroundColor: "#FFFFFF",
    gap: 10,
  },
  addItemNameInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#1F2925",
  },
  addItemQtyInput: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#1F2925",
  },
  saveItemButton: {
    marginTop: 4,
    backgroundColor: "#34C759",
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  saveItemButtonDisabled: {
    backgroundColor: "#A7DDB7",
  },
  saveItemButtonText: {
    color: "#FFFFFF",
    fontWeight: "600",
  },
  generateMealPlanButtonContainer: {
    position: "absolute",
    bottom: 32,
    left: 0,
    right: 0,
  },
});
