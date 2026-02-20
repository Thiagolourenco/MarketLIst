export type GroceryListStatus = "active" | "done" | "archived";

export interface GroceryList {
  id: string;
  name: string;
  userId: string;
  status: GroceryListStatus;
  createdAt: Date;
  updatedAt: Date;
}
