export type MealTime = "朝" | "昼" | "晩" | "間食";

export type MealTag =
  | "時短"
  | "要調理"
  | "がっつり"
  | "軽め"
  | "コンビニ"
  | "揚げ物代替"
  | "業務スーパー";

export interface Meal {
  id: string;
  name: string;
  mealTimes: MealTime[];
  tags: MealTag[];
  memo?: string;
  isCustom: boolean;
  imageDataUrl?: string;
  calories?: number;
  proteinG?: number;
  fatG?: number;
  carbG?: number;
}

export const ALL_MEAL_TIMES: MealTime[] = ["朝", "昼", "晩", "間食"];

export const ALL_TAGS: MealTag[] = [
  "時短",
  "要調理",
  "がっつり",
  "軽め",
  "コンビニ",
  "揚げ物代替",
  "業務スーパー",
];

export type Sex = "male" | "female";
export type ActivityLevel = "low" | "normal" | "high";
export type GoalPhase = "cut" | "maintain" | "bulk";

export interface Profile {
  heightCm: number | null;
  weightKg: number | null;
  age: number | null;
  sex: Sex;
  activityLevel: ActivityLevel;
  goalPhase: GoalPhase;
}

export const DEFAULT_PROFILE: Profile = {
  heightCm: null,
  weightKg: null,
  age: null,
  sex: "male",
  activityLevel: "high",
  goalPhase: "cut",
};

export interface Targets {
  calories: number;
  proteinG: number;
  fatG: number;
  carbG: number;
}

export interface DiaryEntry {
  id: string;
  date: string; // YYYY-MM-DD
  mealTime: MealTime;
  label: string;
  servings: number;
  calories: number;
  proteinG: number;
  fatG: number;
  carbG: number;
  mealId?: string;
}
