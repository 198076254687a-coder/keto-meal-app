import type { DiaryEntry, Meal, MealTime, Targets } from "../types";

const MAIN_SLOTS: MealTime[] = ["朝", "昼", "晩"];
const SNACK_BASELINE_RATIO = 0.1;

const MIN_SERVINGS = 0.5;
const MAX_SERVINGS = 3;

function roundToHalf(n: number): number {
  return Math.round(n * 2) / 2;
}

function baselineForSlot(mealTime: MealTime, targets: Targets): number {
  if (mealTime === "間食") return targets.calories * SNACK_BASELINE_RATIO;
  return targets.calories / MAIN_SLOTS.length;
}

function caloriesBySlot(entries: DiaryEntry[]): Record<MealTime, number> {
  const totals: Record<MealTime, number> = { 朝: 0, 昼: 0, 晩: 0, 間食: 0 };
  for (const e of entries) {
    totals[e.mealTime] = (totals[e.mealTime] ?? 0) + e.calories;
  }
  return totals;
}

export interface PortionSuggestion {
  targetCaloriesForSlot: number;
  servings: number;
  note: string;
}

/**
 * 今日すでに食べた分(mealTime別)を踏まえて、この時間帯にどれくらい食べるとよいかを計算する。
 * 例: 朝を食べていない/少なかった場合、昼・晩の目安を多めにする。
 */
export function suggestPortion(
  mealTime: MealTime,
  meal: Meal,
  targets: Targets,
  todayEntries: DiaryEntry[],
): PortionSuggestion {
  const totalConsumedToday = todayEntries.reduce((sum, e) => sum + e.calories, 0);
  const remainingToday = Math.max(0, targets.calories - totalConsumedToday);
  const bySlot = caloriesBySlot(todayEntries);

  let targetForSlot: number;
  let note: string;

  if (mealTime === "間食") {
    targetForSlot = Math.min(remainingToday, baselineForSlot("間食", targets));
    note = "間食は控えめが目安です";
  } else {
    const slotIndex = MAIN_SLOTS.indexOf(mealTime);
    const pastSlots = MAIN_SLOTS.slice(0, slotIndex);
    const futureSlotsCount = MAIN_SLOTS.length - slotIndex; // この時間帯を含む残り主食事数

    const pastShortfall = pastSlots.reduce((sum, slot) => {
      const shortfall = baselineForSlot(slot, targets) - bySlot[slot];
      return sum + Math.max(0, shortfall);
    }, 0);

    const baseline = baselineForSlot(mealTime, targets);
    targetForSlot = baseline + pastShortfall / futureSlotsCount;
    targetForSlot = Math.min(targetForSlot, remainingToday || targetForSlot);
    targetForSlot = Math.min(targetForSlot, baseline * 2.5);
    targetForSlot = Math.max(targetForSlot, baseline * 0.5);

    if (pastShortfall > baseline * 0.15) {
      note = "前の時間帯が少なめだったので、多めの目安です";
    } else if (totalConsumedToday > targets.calories) {
      note = "今日は目標カロリーを超えています。軽めが目安です";
    } else {
      note = "通常の目安量です";
    }
  }

  let servings = 1;
  if (meal.calories && meal.calories > 0) {
    servings = roundToHalf(targetForSlot / meal.calories);
    servings = Math.min(MAX_SERVINGS, Math.max(MIN_SERVINGS, servings));
  }

  return {
    targetCaloriesForSlot: Math.round(targetForSlot),
    servings,
    note,
  };
}
