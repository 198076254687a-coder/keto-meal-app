import { useMemo, useState } from "react";
import type { DiaryEntry, Meal, MealTag, MealTime, Targets } from "../types";
import { ALL_MEAL_TIMES, ALL_TAGS } from "../types";
import { currentMealTime, todayDateString } from "../utils/nutrition";
import { suggestPortion } from "../utils/portionSuggestion";
import type { PortionSuggestion } from "../utils/portionSuggestion";

function pickRandom(arr: Meal[], excludeId?: string): Meal | null {
  const pool = excludeId ? arr.filter((m) => m.id !== excludeId) : arr;
  const source = pool.length > 0 ? pool : arr;
  if (source.length === 0) return null;
  return source[Math.floor(Math.random() * source.length)];
}

interface Props {
  meals: Meal[];
  entries: DiaryEntry[];
  targets: Targets | null;
  onLog: (entry: Omit<DiaryEntry, "id">) => void;
}

export function Suggest({ meals, entries, targets, onLog }: Props) {
  const [mealTime, setMealTime] = useState<MealTime>(currentMealTime());
  const [activeTags, setActiveTags] = useState<MealTag[]>([]);
  const [result, setResult] = useState<Meal | null>(null);
  const [logged, setLogged] = useState(false);

  const todayEntries = useMemo(
    () => entries.filter((e) => e.date === todayDateString()),
    [entries],
  );

  const portion: PortionSuggestion | null = useMemo(() => {
    if (!result || !targets) return null;
    return suggestPortion(mealTime, result, targets, todayEntries);
  }, [result, targets, mealTime, todayEntries]);

  const filtered = useMemo(() => {
    return meals.filter((m) => {
      if (!m.mealTimes.includes(mealTime)) return false;
      if (activeTags.length === 0) return true;
      return activeTags.every((t) => m.tags.includes(t));
    });
  }, [meals, mealTime, activeTags]);

  const toggleTag = (tag: MealTag) => {
    setActiveTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
    setResult(null);
  };

  const suggest = () => {
    setResult(pickRandom(filtered, result?.id));
    setLogged(false);
  };

  const suggestFriedAlternative = () => {
    setActiveTags(["揚げ物代替"]);
    const pool = meals.filter(
      (m) => m.mealTimes.includes(mealTime) && m.tags.includes("揚げ物代替"),
    );
    setResult(pickRandom(pool));
    setLogged(false);
  };

  const servings = portion?.servings ?? 1;
  const scaledCalories = result?.calories != null ? Math.round(result.calories * servings) : undefined;
  const scaledProtein = result?.proteinG != null ? Math.round(result.proteinG * servings) : undefined;
  const scaledFat = result?.fatG != null ? Math.round(result.fatG * servings) : undefined;
  const scaledCarb = result?.carbG != null ? Math.round(result.carbG * servings) : undefined;

  const logThis = () => {
    if (!result) return;
    onLog({
      date: todayDateString(),
      mealTime,
      label: servings === 1 ? result.name : `${result.name} ×${servings}`,
      servings,
      calories: scaledCalories ?? 0,
      proteinG: scaledProtein ?? 0,
      fatG: scaledFat ?? 0,
      carbG: scaledCarb ?? 0,
      mealId: result.id,
    });
    setLogged(true);
  };

  return (
    <div className="suggest">
      <div className="field-group">
        <div className="field-label">いつ食べる?</div>
        <div className="chip-row">
          {ALL_MEAL_TIMES.map((t) => (
            <button
              key={t}
              className={`chip ${mealTime === t ? "chip-active" : ""}`}
              onClick={() => {
                setMealTime(t);
                setResult(null);
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="field-group">
        <div className="field-label">条件 (任意・複数可)</div>
        <div className="chip-row">
          {ALL_TAGS.map((tag) => (
            <button
              key={tag}
              className={`chip ${activeTags.includes(tag) ? "chip-active" : ""}`}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      <div className="suggest-actions">
        <button className="btn btn-primary" onClick={suggest}>
          {result ? "もう一回" : "今日は何食べる?"}
        </button>
        <button className="btn btn-warn" onClick={suggestFriedAlternative}>
          揚げ物食べたい...代わりに何か
        </button>
      </div>

      {result ? (
        <div className="result-card">
          {result.imageDataUrl ? (
            <img src={result.imageDataUrl} alt="" className="result-image" />
          ) : null}
          <div className="result-name">{result.name}</div>
          <div className="chip-row">
            {result.tags.map((t) => (
              <span key={t} className="chip chip-tag">
                {t}
              </span>
            ))}
          </div>

          {portion && result.calories != null ? (
            <div className="portion-suggestion">
              <div className="portion-suggestion-servings">
                目安量: {servings}人前
              </div>
              <div className="portion-suggestion-note">{portion.note}</div>
            </div>
          ) : null}

          {scaledCalories != null ? (
            <div className="meal-item-nutrition">
              {scaledCalories}kcal ・ P{scaledProtein ?? 0} F{scaledFat ?? 0} C
              {scaledCarb ?? 0}
              {servings !== 1 ? ` (1人前 ${result.calories}kcal ×${servings})` : ""}
            </div>
          ) : null}
          {result.memo ? <div className="result-memo">{result.memo}</div> : null}

          <button
            className="btn btn-primary log-btn"
            disabled={logged}
            onClick={logThis}
          >
            {logged ? "記録に追加しました" : "この内容で日記に記録する"}
          </button>
        </div>
      ) : (
        <div className="result-empty">
          {filtered.length === 0
            ? "条件に合うパターンがありません。条件を減らすか、マイパターンに追加してください。"
            : "ボタンを押すと提案します"}
        </div>
      )}
    </div>
  );
}
