import { useState } from "react";
import type { Meal, MealTag, MealTime } from "../types";
import { MealForm } from "./MealForm";

interface Props {
  meals: Meal[];
  onAdd: (data: {
    name: string;
    mealTimes: MealTime[];
    tags: MealTag[];
    memo?: string;
    imageDataUrl?: string;
    calories?: number;
    proteinG?: number;
    fatG?: number;
    carbG?: number;
  }) => void;
  onUpdate: (id: string, patch: Partial<Meal>) => void;
  onDelete: (id: string) => void;
}

export function MealList({ meals, onAdd, onUpdate, onDelete }: Props) {
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const editing = meals.find((m) => m.id === editingId) ?? null;

  return (
    <div className="meal-list">
      {showAdd ? (
        <div className="card">
          <MealForm
            onSubmit={(data) => {
              onAdd(data);
              setShowAdd(false);
            }}
            onCancel={() => setShowAdd(false)}
          />
        </div>
      ) : (
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          + マイパターンを追加
        </button>
      )}

      <ul className="meal-items">
        {meals.map((m) => (
          <li key={m.id} className="meal-item">
            {editing?.id === m.id ? (
              <div className="card">
                <MealForm
                  initial={m}
                  onSubmit={(data) => {
                    onUpdate(m.id, data);
                    setEditingId(null);
                  }}
                  onCancel={() => setEditingId(null)}
                />
              </div>
            ) : (
              <>
                <div className="meal-item-main">
                  {m.imageDataUrl ? (
                    <img src={m.imageDataUrl} alt="" className="meal-item-thumb" />
                  ) : null}
                  <div className="meal-item-name">
                    {m.name}
                    {!m.isCustom ? <span className="badge">既定</span> : null}
                  </div>
                  <div className="chip-row">
                    {m.mealTimes.map((t) => (
                      <span key={t} className="chip chip-tag">
                        {t}
                      </span>
                    ))}
                    {m.tags.map((t) => (
                      <span key={t} className="chip chip-tag">
                        {t}
                      </span>
                    ))}
                  </div>
                  {m.calories != null ? (
                    <div className="meal-item-nutrition">
                      {m.calories}kcal ・ P{m.proteinG ?? 0} F{m.fatG ?? 0} C
                      {m.carbG ?? 0}
                    </div>
                  ) : null}
                  {m.memo ? <div className="result-memo">{m.memo}</div> : null}
                </div>
                <div className="meal-item-actions">
                  <button className="btn-icon" onClick={() => setEditingId(m.id)}>
                    編集
                  </button>
                  <button
                    className="btn-icon btn-danger"
                    onClick={() => {
                      if (confirm(`「${m.name}」を削除しますか?`)) {
                        onDelete(m.id);
                      }
                    }}
                  >
                    削除
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
