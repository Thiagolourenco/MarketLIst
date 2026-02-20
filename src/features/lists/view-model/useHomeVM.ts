import { useSession } from "@/core/hooks/useSession";
import { useCallback, useEffect, useState } from "react";
import { CreateCategoryInput, ListsRepository } from "../data/ListsRepository";
import { GroceryList } from "../domain/grocery-list.entity";

export function useHomeVM() {
  const { session, isLoading: isSessionLoading } = useSession();
  const [lists, setLists] = useState<GroceryList[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const repository = new ListsRepository();

  const loadLists = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await repository.getAll();
      setLists(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Erro ao carregar listas");
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Só busca listas depois que a sessão foi carregada (evita getAll sem JWT / RLS retornar vazio)
  useEffect(() => {
    if (!isSessionLoading) {
      loadLists();
    }
  }, [isSessionLoading, loadLists]);

  const createList = useCallback(
    async (
      listName: string,
      categories: CreateCategoryInput[],
    ): Promise<GroceryList | null> => {
      console.log("categories", JSON.stringify(categories, null, 2));
      const userId = session?.user?.id;
      if (!userId) {
        setCreateError("Faça login para criar listas.");
        if (__DEV__) {
          console.warn(
            "[useHomeVM] createList: sem session.user.id — faça login para criar listas.",
          );
        }
        return null;
      }
      setCreateError(null);
      try {
        const created = await repository.createListWithCategoriesAndItems(
          listName,
          userId,
          categories,
        );
        await loadLists();
        return created;
      } catch (err: unknown) {
        console.log("err", err);
        const message =
          err instanceof Error ? err.message : "Erro ao criar lista";
        setCreateError(message);
        return null;
      }
    },
    [session?.user?.id, loadLists],
  );

  return {
    lists,
    isLoading,
    error,
    createError,
    refresh: loadLists,
    createList,
  };
}
