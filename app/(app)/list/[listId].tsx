import { useLocalSearchParams } from "expo-router";
import { ListDetailsView } from "@/src/features/lists/view/ListDetailsView";

export default function ListDetailsScreen() {
  const { listId } = useLocalSearchParams<{ listId: string }>();
  return <ListDetailsView listId={listId ?? ""} />;
}
