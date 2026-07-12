import { useCallback, useEffect, useState } from "react";
import type { DiaryEntry, MealTime } from "../types";

const STORAGE_KEY = "keto-meal-app:diary";

function guessMealTimeFromId(id: string): MealTime {
  const match = id.match(/^e-(\d+)$/);
  const timestamp = match ? Number(match[1]) : Date.now();
  const hour = new Date(timestamp).getHours();
  if (hour < 10) return "朝";
  if (hour < 15) return "昼";
  if (hour < 21) return "晩";
  return "間食";
}

function loadEntries(): DiaryEntry[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as DiaryEntry[];
    if (!Array.isArray(parsed)) return [];
    return parsed.map((e) =>
      e.mealTime ? e : { ...e, mealTime: guessMealTimeFromId(e.id) },
    );
  } catch {
    return [];
  }
}

export function useDiary() {
  const [entries, setEntries] = useState<DiaryEntry[]>(() => loadEntries());

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  }, [entries]);

  const addEntry = useCallback((entry: Omit<DiaryEntry, "id">) => {
    setEntries((prev) => [...prev, { ...entry, id: `e-${Date.now()}` }]);
  }, []);

  const removeEntry = useCallback((id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  }, []);

  return { entries, addEntry, removeEntry };
}
