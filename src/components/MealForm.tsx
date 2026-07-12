import { useState } from "react";
import type { Meal, MealTag, MealTime } from "../types";
import { ALL_MEAL_TIMES, ALL_TAGS } from "../types";

interface Props {
  initial?: Meal;
  onSubmit: (data: {
    name: string;
    mealTimes: MealTime[];
    tags: MealTag[];
    memo?: string;
  }) => void;
  onCancel?: () => void;
}

export function MealForm({ initial, onSubmit, onCancel }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [mealTimes, setMealTimes] = useState<MealTime[]>(
    initial?.mealTimes ?? [],
  );
  const [tags, setTags] = useState<MealTag[]>(initial?.tags ?? []);
  const [memo, setMemo] = useState(initial?.memo ?? "");

  const toggle = <T,>(list: T[], setList: (v: T[]) => void, v: T) => {
    setList(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);
  };

  const canSubmit = name.trim().length > 0 && mealTimes.length > 0;

  return (
    <div className="meal-form">
      <label className="field-label" htmlFor="meal-name">
        料理名
      </label>
      <input
        id="meal-name"
        className="text-input"
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="例: 鶏むね肉のソテー + 温野菜"
      />

      <div className="field-label">食べる時間帯</div>
      <div className="chip-row">
        {ALL_MEAL_TIMES.map((t) => (
          <button
            key={t}
            type="button"
            className={`chip ${mealTimes.includes(t) ? "chip-active" : ""}`}
            onClick={() => toggle(mealTimes, setMealTimes, t)}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="field-label">タグ</div>
      <div className="chip-row">
        {ALL_TAGS.map((tag) => (
          <button
            key={tag}
            type="button"
            className={`chip ${tags.includes(tag) ? "chip-active" : ""}`}
            onClick={() => toggle(tags, setTags, tag)}
          >
            {tag}
          </button>
        ))}
      </div>

      <label className="field-label" htmlFor="meal-memo">
        メモ (任意)
      </label>
      <input
        id="meal-memo"
        className="text-input"
        value={memo}
        onChange={(e) => setMemo(e.target.value)}
        placeholder="例: 皮目をパリパリに焼く"
      />

      <div className="suggest-actions">
        <button
          className="btn btn-primary"
          disabled={!canSubmit}
          onClick={() =>
            onSubmit({ name: name.trim(), mealTimes, tags, memo: memo.trim() || undefined })
          }
        >
          保存
        </button>
        {onCancel ? (
          <button className="btn" onClick={onCancel}>
            キャンセル
          </button>
        ) : null}
      </div>
    </div>
  );
}
