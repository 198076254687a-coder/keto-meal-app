import { useCallback, useEffect, useState } from "react";
import type { DiaryEntry } from "../types";

const STORAGE_KEY = "keto-meal-app:diary";

function loadEntries(): DiaryEntry[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw) as DiaryEntry[];
    return Array.isArray(parsed) ? parsed : [];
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
