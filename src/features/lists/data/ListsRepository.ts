import { supabase } from "@/core/lib/supabase";
import { GroceryList } from "../domain/grocery-list.entity";
import { mapToGroceryList } from "./lists.mapper";

export type CreateCategoryInput = {
  name: string;
  items: { name: string; quantity: string }[];
};

export type GroceryListDetails = {
  id: string;
  name: string;
  categories: {
    id: string;
    name: string;
    items: {
      id: string;
      name: string;
      quantityLabel: string;
      checked: boolean;
    }[];
  }[];
};

export type ParsedQuantity = {
  quantity: number;
  unit: string | null;
};

export type ListItemCounts = Record<string, { total: number; checked: number }>;

export class ListsRepository {
  async getAll(): Promise<GroceryList[]> {
    const { data, error } = await supabase
      .from("grocery_lists")
      .select("*")
      .order("created_at", { ascending: false });

    console.log("data", data);
    if (error) throw error;
    return data?.map(mapToGroceryList) || [];
  }

  /** Retorna total e quantidade marcada (checked) de itens por lista, para exibir progresso. */
  async getItemCounts(listIds: string[]): Promise<ListItemCounts> {
    if (listIds.length === 0) return {};
    const { data, error } = await supabase
      .from("grocery_items")
      .select("list_id, checked")
      .in("list_id", listIds);
    if (error) throw error;
    const counts: ListItemCounts = {};
    for (const id of listIds) counts[id] = { total: 0, checked: 0 };
    for (const row of data ?? []) {
      const id = row.list_id;
      if (counts[id] != null) {
        counts[id].total += 1;
        if (row.checked) counts[id].checked += 1;
      }
    }
    return counts;
  }

  async getById(id: string): Promise<GroceryList> {
    const { data, error } = await supabase
      .from("grocery_lists")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return mapToGroceryList(data);
  }

  async getListDetails(listId: string): Promise<GroceryListDetails> {
    const { data: list, error: listErr } = await supabase
      .from("grocery_lists")
      .select("id, name")
      .eq("id", listId)
      .single();
    if (listErr) throw listErr;

    const { data: categories, error: catErr } = await supabase
      .from("grocery_list_categories")
      .select("id, name, sort_order")
      .eq("list_id", listId)
      .order("sort_order", { ascending: true });
    if (catErr) throw catErr;

    const { data: items, error: itemErr } = await supabase
      .from("grocery_items")
      .select("id, name, quantity, unit, checked, sort_order, category_id")
      .eq("list_id", listId)
      .order("sort_order", { ascending: true });
    if (itemErr) throw itemErr;

    const byCategory = new Map<string, GroceryListDetails["categories"][number]>();

    (categories ?? []).forEach((cat) => {
      byCategory.set(cat.id, { id: cat.id, name: cat.name, items: [] });
    });

    const uncategorized: GroceryListDetails["categories"][number] = {
      id: "uncategorized",
      name: "OUTROS",
      items: [],
    };

    (items ?? []).forEach((item) => {
      const quantity = item.quantity ?? "";
      const unit = item.unit ?? "";
      const quantityLabel =
        quantity || unit ? `${quantity}${unit ? ` ${unit}` : ""}`.trim() : "1 unit";
      const mapped = {
        id: item.id,
        name: item.name,
        quantityLabel,
        checked: item.checked ?? false,
      };

      if (item.category_id && byCategory.has(item.category_id)) {
        byCategory.get(item.category_id)!.items.push(mapped);
      } else {
        uncategorized.items.push(mapped);
      }
    });

    const mappedCategories = Array.from(byCategory.values());
    if (uncategorized.items.length > 0) mappedCategories.push(uncategorized);

    return {
      id: list.id,
      name: list.name,
      categories: mappedCategories,
    };
  }

  async updateItemChecked(itemId: string, checked: boolean): Promise<void> {
    const { error } = await supabase
      .from("grocery_items")
      .update({ checked })
      .eq("id", itemId);
    if (error) throw error;
  }

  async addItemToList(
    listId: string,
    categoryId: string | null,
    name: string,
    quantityText: string,
  ): Promise<{
    id: string;
    name: string;
    checked: boolean;
    quantityLabel: string;
    categoryId: string;
  }> {
    let resolvedCategoryId = categoryId;
    if (!resolvedCategoryId) {
      const { data: createdCategory, error: catErr } = await supabase
        .from("grocery_list_categories")
        .insert({
          list_id: listId,
          name: "OUTROS",
          sort_order: 999,
        })
        .select("id")
        .single();
      if (catErr) throw catErr;
      resolvedCategoryId = createdCategory.id;
    }

    const parsed = parseQuantity(quantityText);
    const { data: createdItem, error: itemErr } = await supabase
      .from("grocery_items")
      .insert({
        list_id: listId,
        category_id: resolvedCategoryId,
        name,
        quantity: parsed.quantity,
        unit: parsed.unit,
      })
      .select("id, name, checked, quantity, unit, category_id")
      .single();

    if (itemErr) throw itemErr;

    return {
      id: createdItem.id,
      name: createdItem.name,
      checked: createdItem.checked ?? false,
      quantityLabel: `${createdItem.quantity ?? 1}${createdItem.unit ? ` ${createdItem.unit}` : ""}`.trim(),
      categoryId: createdItem.category_id,
    };
  }

  async create(list: Partial<GroceryList>): Promise<GroceryList> {
    const row = {
      name: list.name,
      user_id: list.userId,
      status: list.status ?? "active",
    };
    const { data, error } = await supabase
      .from("grocery_lists")
      .insert(row)
      .select()
      .single();

    if (error) throw error;
    return mapToGroceryList(data);
  }

  async createListWithCategoriesAndItems(
    listName: string,
    userId: string,
    categories: CreateCategoryInput[],
  ): Promise<GroceryList> {
    console.log("listName", listName);
    console.log("userId", userId);
    console.log("categories", JSON.stringify(categories, null, 2));
    const { data: listRow, error: listErr } = await supabase
      .from("grocery_lists")
      .insert({ name: listName, user_id: userId })
      .select()
      .single();

    console.log("listRow", listRow);
    if (listErr) throw listErr;
    const listId = listRow.id;

    for (let i = 0; i < categories.length; i++) {
      const cat = categories[i];
      const { data: catRow, error: catErr } = await supabase
        .from("grocery_list_categories")
        .insert({ list_id: listId, name: cat.name, sort_order: i })
        .select()
        .single();

      if (catErr) throw catErr;
      const categoryId = catRow.id;

      for (let j = 0; j < cat.items.length; j++) {
        const it = cat.items[j];
        const q = parseFloat(it.quantity?.trim() || "1");
        const quantity = Number.isNaN(q) ? 1 : q;
        const { error: itemErr } = await supabase.from("grocery_items").insert({
          list_id: listId,
          category_id: categoryId,
          name: it.name,
          quantity,
          sort_order: j,
        });

        if (itemErr) throw itemErr;
      }
    }

    return mapToGroceryList(listRow);
  }

  async update(
    id: string,
    updates: Partial<GroceryList>,
  ): Promise<GroceryList> {
    const { data, error } = await supabase
      .from("grocery_lists")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return mapToGroceryList(data);
  }

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from("grocery_lists")
      .delete()
      .eq("id", id);

    if (error) throw error;
  }
}

function parseQuantity(input: string): ParsedQuantity {
  const raw = input.trim();
  if (!raw) {
    return { quantity: 1, unit: null };
  }

  const match = raw.match(/^(\d+(?:[.,]\d+)?)\s*(.*)$/);
  if (!match) {
    return { quantity: 1, unit: raw };
  }

  const normalized = match[1].replace(",", ".");
  const parsedNumber = Number.parseFloat(normalized);
  return {
    quantity: Number.isNaN(parsedNumber) ? 1 : parsedNumber,
    unit: match[2]?.trim() ? match[2].trim() : null,
  };
}
