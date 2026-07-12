import type { ActivityLevel, GoalPhase, MealTime, Profile, Targets } from "../types";

const ACTIVITY_MULTIPLIER: Record<ActivityLevel, number> = {
  low: 1.2,
  normal: 1.375,
  high: 1.55,
};

const CALORIE_ADJUST: Record<GoalPhase, number> = {
  cut: -500,
  maintain: 0,
  bulk: 300,
};

const PROTEIN_PER_KG = 2.0;
const CARB_TARGET_G = 50;
const MIN_CALORIES = 1200;
const MIN_FAT_G = 30;

export function isProfileComplete(profile: Profile): boolean {
  return (
    profile.heightCm != null &&
    profile.heightCm > 0 &&
    profile.weightKg != null &&
    profile.weightKg > 0 &&
    profile.age != null &&
    profile.age > 0
  );
}

export function calcTargets(profile: Profile): Targets | null {
  if (!isProfileComplete(profile)) return null;
  const h = profile.heightCm as number;
  const w = profile.weightKg as number;
  const age = profile.age as number;

  const bmr =
    profile.sex === "male"
      ? 10 * w + 6.25 * h - 5 * age + 5
      : 10 * w + 6.25 * h - 5 * age - 161;

  const tdee = bmr * ACTIVITY_MULTIPLIER[profile.activityLevel];
  const calories = Math.max(
    MIN_CALORIES,
    Math.round(tdee + CALORIE_ADJUST[profile.goalPhase]),
  );

  const proteinG = Math.round(w * PROTEIN_PER_KG);
  const carbG = CARB_TARGET_G;
  const fatCalories = calories - proteinG * 4 - carbG * 4;
  const fatG = Math.max(MIN_FAT_G, Math.round(fatCalories / 9));

  return { calories, proteinG, fatG, carbG };
}

export function todayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function currentMealTime(): MealTime {
  const h = new Date().getHours();
  if (h < 10) return "朝";
  if (h < 15) return "昼";
  if (h < 21) return "晩";
  return "間食";
}
