export type MealTime = "朝" | "昼" | "晩" | "間食";

export type MealTag =
  | "時短"
  | "要調理"
  | "がっつり"
  | "軽め"
  | "コンビニ"
  | "揚げ物代替";

export interface Meal {
  id: string;
  name: string;
  mealTimes: MealTime[];
  tags: MealTag[];
  memo?: string;
  isCustom: boolean;
  imageDataUrl?: string;
}

export const ALL_MEAL_TIMES: MealTime[] = ["朝", "昼", "晩", "間食"];

export const ALL_TAGS: MealTag[] = [
  "時短",
  "要調理",
  "がっつり",
  "軽め",
  "コンビニ",
  "揚げ物代替",
];
