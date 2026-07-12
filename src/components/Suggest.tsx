import { useMemo, useState } from "react";
import type { Meal, MealTag, MealTime } from "../types";
import { ALL_MEAL_TIMES, ALL_TAGS } from "../types";

function currentMealTime(): MealTime {
  const h = new Date().getHours();
  if (h < 10) return "朝";
  if (h < 15) return "昼";
  if (h < 21) return "晩";
  return "間食";
}

function pickRandom(arr: Meal[], excludeId?: string): Meal | null {
  const pool = excludeId ? arr.filter((m) => m.id !== excludeId) : arr;
  const source = pool.length > 0 ? pool : arr;
  if (source.length === 0) return null;
  return source[Math.floor(Math.random() * source.length)];
}

interface Props {
  meals: Meal[];
}

export function Suggest({ meals }: Props) {
  const [mealTime, setMealTime] = useState<MealTime>(currentMealTime());
  const [activeTags, setActiveTags] = useState<MealTag[]>([]);
  const [result, setResult] = useState<Meal | null>(null);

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
  };

  const suggestFriedAlternative = () => {
    setActiveTags(["揚げ物代替"]);
    const pool = meals.filter(
      (m) => m.mealTimes.includes(mealTime) && m.tags.includes("揚げ物代替"),
    );
    setResult(pickRandom(pool));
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
          {result.calories != null ? (
            <div className="meal-item-nutrition">
              {result.calories}kcal ・ P{result.proteinG ?? 0} F
              {result.fatG ?? 0} C{result.carbG ?? 0}
            </div>
          ) : null}
          {result.memo ? <div className="result-memo">{result.memo}</div> : null}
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
