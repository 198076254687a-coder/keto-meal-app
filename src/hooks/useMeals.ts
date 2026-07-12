import { useCallback, useEffect, useState } from "react";
import type { Meal } from "../types";
import { defaultMeals } from "../data/defaultMeals";

const STORAGE_KEY = "keto-meal-app:meals";

function loadMeals(): Meal[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return defaultMeals;
  try {
    const parsed = JSON.parse(raw) as Meal[];
    if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    return defaultMeals;
  } catch {
    return defaultMeals;
  }
}

export function useMeals() {
  const [meals, setMeals] = useState<Meal[]>(() => loadMeals());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(meals));
  }, [meals]);

  const addMeal = useCallback((meal: Omit<Meal, "id" | "isCustom">) => {
    setMeals((prev) => [
      ...prev,
      { ...meal, id: `c-${Date.now()}`, isCustom: true },
    ]);
  }, []);

  const updateMeal = useCallback((id: string, patch: Partial<Meal>) => {
    setMeals((prev) =>
      prev.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    );
  }, []);

  const deleteMeal = useCallback((id: string) => {
    setMeals((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const resetToDefaults = useCallback(() => {
    setMeals(defaultMeals);
  }, []);

  return { meals, addMeal, updateMeal, deleteMeal, resetToDefaults };
}
