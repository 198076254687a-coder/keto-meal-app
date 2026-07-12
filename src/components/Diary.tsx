import { useMemo, useState } from "react";
import type { DiaryEntry, Meal, MealTime, Profile } from "../types";
import { ALL_MEAL_TIMES } from "../types";
import { calcTargets, currentMealTime, todayDateString } from "../utils/nutrition";
import { NutrientMeter } from "./NutrientMeter";
import { TrendChart } from "./TrendChart";
import { PfcHistory } from "./PfcHistory";

interface Props {
  meals: Meal[];
  profile: Profile;
  entries: DiaryEntry[];
  onAdd: (entry: Omit<DiaryEntry, "id">) => void;
  onRemove: (id: string) => void;
}

function toNum(v: string): number {
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

export function Diary({ meals, profile, entries, onAdd, onRemove }: Props) {
  const [date, setDate] = useState(todayDateString());
  const [showAdd, setShowAdd] = useState(false);
  const [mode, setMode] = useState<"pattern" | "manual">("pattern");
  const [entryMealTime, setEntryMealTime] = useState<MealTime>(currentMealTime());
  const [selectedMealId, setSelectedMealId] = useState("");
  const [servings, setServings] = useState("1");
  const [manualLabel, setManualLabel] = useState("");
  const [manualCal, setManualCal] = useState("");
  const [manualP, setManualP] = useState("");
  const [manualF, setManualF] = useState("");
  const [manualC, setManualC] = useState("");

  const targets = calcTargets(profile);
  const dayEntries = useMemo(
    () => entries.filter((e) => e.date === date),
    [entries, date],
  );

  const dayTotals = useMemo(
    () =>
      dayEntries.reduce(
        (acc, e) => ({
          calories: acc.calories + e.calories,
          proteinG: acc.proteinG + e.proteinG,
          fatG: acc.fatG + e.fatG,
          carbG: acc.carbG + e.carbG,
        }),
        { calories: 0, proteinG: 0, fatG: 0, carbG: 0 },
      ),
    [dayEntries],
  );

  const selectedMeal = meals.find((m) => m.id === selectedMealId);
  const servingsNum = Math.max(0, toNum(servings) || 0);

  const resetAddForm = () => {
    setSelectedMealId("");
    setServings("1");
    setManualLabel("");
    setManualCal("");
    setManualP("");
    setManualF("");
    setManualC("");
    setEntryMealTime(currentMealTime());
  };

  const handleSelectMeal = (id: string) => {
    setSelectedMealId(id);
    const meal = meals.find((m) => m.id === id);
    if (meal && !meal.mealTimes.includes(entryMealTime)) {
      setEntryMealTime(meal.mealTimes[0]);
    }
  };

  const submitFromPattern = () => {
    if (!selectedMeal || servingsNum <= 0) return;
    onAdd({
      date,
      mealTime: entryMealTime,
      label: servingsNum === 1 ? selectedMeal.name : `${selectedMeal.name} ×${servingsNum}`,
      servings: servingsNum,
      calories: Math.round((selectedMeal.calories ?? 0) * servingsNum),
      proteinG: Math.round((selectedMeal.proteinG ?? 0) * servingsNum),
      fatG: Math.round((selectedMeal.fatG ?? 0) * servingsNum),
      carbG: Math.round((selectedMeal.carbG ?? 0) * servingsNum),
      mealId: selectedMeal.id,
    });
    resetAddForm();
    setShowAdd(false);
  };

  const submitManual = () => {
    if (manualLabel.trim() === "") return;
    onAdd({
      date,
      mealTime: entryMealTime,
      label: manualLabel.trim(),
      servings: 1,
      calories: toNum(manualCal),
      proteinG: toNum(manualP),
      fatG: toNum(manualF),
      carbG: toNum(manualC),
    });
    resetAddForm();
    setShowAdd(false);
  };

  return (
    <div className="diary">
      <input
        type="date"
        className="text-input date-input"
        value={date}
        onChange={(e) => setDate(e.target.value)}
      />

      {targets ? (
        <div className="card">
          <NutrientMeter
            label="カロリー"
            current={dayTotals.calories}
            target={targets.calories}
            unit="kcal"
            warnOnOver={profile.goalPhase !== "bulk"}
          />
          <NutrientMeter
            label="たんぱく質"
            current={dayTotals.proteinG}
            target={targets.proteinG}
            unit="g"
          />
          <NutrientMeter
            label="脂質"
            current={dayTotals.fatG}
            target={targets.fatG}
            unit="g"
            warnOnOver={profile.goalPhase !== "bulk"}
          />
          <NutrientMeter
            label="炭水化物"
            current={dayTotals.carbG}
            target={targets.carbG}
            unit="g"
            warnOnOver
          />
        </div>
      ) : (
        <div className="result-empty">
          「設定」タブで身長・体重・年齢を入力すると、目標に対する不足量が分かります
        </div>
      )}

      {showAdd ? (
        <div className="card">
          <div className="chip-row">
            <button
              type="button"
              className={`chip ${mode === "pattern" ? "chip-active" : ""}`}
              onClick={() => setMode("pattern")}
            >
              パターンから
            </button>
            <button
              type="button"
              className={`chip ${mode === "manual" ? "chip-active" : ""}`}
              onClick={() => setMode("manual")}
            >
              自由入力
            </button>
          </div>

          <div className="field-label">時間帯</div>
          <div className="chip-row">
            {ALL_MEAL_TIMES.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip ${entryMealTime === t ? "chip-active" : ""}`}
                onClick={() => setEntryMealTime(t)}
              >
                {t}
              </button>
            ))}
          </div>

          {mode === "pattern" ? (
            <>
              <div className="field-label">メニューを選ぶ</div>
              <select
                className="text-input"
                value={selectedMealId}
                onChange={(e) => handleSelectMeal(e.target.value)}
              >
                <option value="">選択してください</option>
                {meals.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                    {m.calories != null ? ` (${m.calories}kcal)` : " (栄養値未設定)"}
                  </option>
                ))}
              </select>
              <div className="field-label">量 (人前)</div>
              <input
                className="text-input"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.5"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
              />
              <div className="suggest-actions">
                <button
                  className="btn btn-primary"
                  disabled={!selectedMeal || servingsNum <= 0}
                  onClick={submitFromPattern}
                >
                  追加
                </button>
                <button className="btn" onClick={() => setShowAdd(false)}>
                  キャンセル
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="field-label">品名</div>
              <input
                className="text-input"
                value={manualLabel}
                onChange={(e) => setManualLabel(e.target.value)}
                placeholder="例: コンビニのゆで卵"
              />
              <div className="nutrition-input-grid">
                <label>
                  <span>kcal</span>
                  <input
                    className="text-input"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={manualCal}
                    onChange={(e) => setManualCal(e.target.value)}
                  />
                </label>
                <label>
                  <span>P (g)</span>
                  <input
                    className="text-input"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={manualP}
                    onChange={(e) => setManualP(e.target.value)}
                  />
                </label>
                <label>
                  <span>F (g)</span>
                  <input
                    className="text-input"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={manualF}
                    onChange={(e) => setManualF(e.target.value)}
                  />
                </label>
                <label>
                  <span>C (g)</span>
                  <input
                    className="text-input"
                    type="number"
                    inputMode="numeric"
                    min="0"
                    value={manualC}
                    onChange={(e) => setManualC(e.target.value)}
                  />
                </label>
              </div>
              <div className="suggest-actions">
                <button
                  className="btn btn-primary"
                  disabled={manualLabel.trim() === ""}
                  onClick={submitManual}
                >
                  追加
                </button>
                <button className="btn" onClick={() => setShowAdd(false)}>
                  キャンセル
                </button>
              </div>
            </>
          )}
        </div>
      ) : (
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          + 記録を追加
        </button>
      )}

      <ul className="meal-items">
        {dayEntries.map((e) => (
          <li key={e.id} className="meal-item">
            <div className="meal-item-main">
              <div className="meal-item-name">
                <span className="badge">{e.mealTime}</span>
                {e.label}
              </div>
              <div className="meal-item-nutrition">
                {e.calories}kcal ・ P{e.proteinG} F{e.fatG} C{e.carbG}
              </div>
            </div>
            <div className="meal-item-actions">
              <button
                className="btn-icon btn-danger"
                onClick={() => onRemove(e.id)}
              >
                削除
              </button>
            </div>
          </li>
        ))}
      </ul>
      {dayEntries.length === 0 ? (
        <div className="result-empty">この日の記録はまだありません</div>
      ) : null}

      {targets ? (
        <TrendChart
          entries={entries}
          targetCalories={targets.calories}
          goalPhase={profile.goalPhase}
        />
      ) : null}

      {targets ? (
        <PfcHistory
          entries={entries}
          targets={targets}
          goalPhase={profile.goalPhase}
          selectedDate={date}
          onSelectDate={setDate}
        />
      ) : null}
    </div>
  );
}
