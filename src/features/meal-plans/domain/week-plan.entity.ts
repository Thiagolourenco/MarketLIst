import { PlanMeal } from './plan-meal.entity';

export interface WeekPlan {
  id: string;
  userId: string;
  sourceListId?: string | null;
  startDate: Date;
  endDate: Date;
  meals: PlanMeal[];
  status: "generated" | "failed";
  createdAt: Date;
  updatedAt: Date;
}
