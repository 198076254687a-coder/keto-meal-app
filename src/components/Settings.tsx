import type { ActivityLevel, GoalPhase, Profile, Sex } from "../types";
import { calcTargets } from "../utils/nutrition";

interface Props {
  profile: Profile;
  onChange: (patch: Partial<Profile>) => void;
}

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: "male", label: "男性" },
  { value: "female", label: "女性" },
];

const ACTIVITY_OPTIONS: { value: ActivityLevel; label: string }[] = [
  { value: "low", label: "低い (デスクワーク中心)" },
  { value: "normal", label: "普通 (週数回運動)" },
  { value: "high", label: "高い (週5日ジム+有酸素)" },
];

const GOAL_OPTIONS: { value: GoalPhase; label: string }[] = [
  { value: "cut", label: "減量" },
  { value: "maintain", label: "維持" },
  { value: "bulk", label: "増量" },
];

function numOrNull(v: string): number | null {
  if (v.trim() === "") return null;
  const n = Number(v);
  return Number.isFinite(n) && n > 0 ? n : null;
}

export function Settings({ profile, onChange }: Props) {
  const targets = calcTargets(profile);

  return (
    <div className="settings">
      <div className="field-label">身長 (cm)</div>
      <input
        className="text-input"
        type="number"
        inputMode="decimal"
        value={profile.heightCm ?? ""}
        onChange={(e) => onChange({ heightCm: numOrNull(e.target.value) })}
        placeholder="177"
      />

      <div className="field-label">体重 (kg)</div>
      <input
        className="text-input"
        type="number"
        inputMode="decimal"
        value={profile.weightKg ?? ""}
        onChange={(e) => onChange({ weightKg: numOrNull(e.target.value) })}
        placeholder="92"
      />

      <div className="field-label">年齢</div>
      <input
        className="text-input"
        type="number"
        inputMode="numeric"
        value={profile.age ?? ""}
        onChange={(e) => onChange({ age: numOrNull(e.target.value) })}
        placeholder="35"
      />

      <div className="field-label">性別</div>
      <div className="chip-row">
        {SEX_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`chip ${profile.sex === opt.value ? "chip-active" : ""}`}
            onClick={() => onChange({ sex: opt.value })}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="field-label">活動レベル</div>
      <div className="chip-row">
        {ACTIVITY_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`chip ${profile.activityLevel === opt.value ? "chip-active" : ""}`}
            onClick={() => onChange({ activityLevel: opt.value })}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="field-label">目標フェーズ</div>
      <div className="chip-row">
        {GOAL_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`chip ${profile.goalPhase === opt.value ? "chip-active" : ""}`}
            onClick={() => onChange({ goalPhase: opt.value })}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {targets ? (
        <div className="card targets-card">
          <div className="field-label">1日の目安</div>
          <div className="targets-grid">
            <div className="targets-item">
              <div className="targets-value">{targets.calories}</div>
              <div className="targets-unit">kcal</div>
            </div>
            <div className="targets-item">
              <div className="targets-value">{targets.proteinG}g</div>
              <div className="targets-unit">たんぱく質</div>
            </div>
            <div className="targets-item">
              <div className="targets-value">{targets.fatG}g</div>
              <div className="targets-unit">脂質</div>
            </div>
            <div className="targets-item">
              <div className="targets-value">{targets.carbG}g</div>
              <div className="targets-unit">炭水化物</div>
            </div>
          </div>
          <div className="targets-note">
            Mifflin-St Jeor式ベースの概算です。体調・数値の推移を見ながら調整してください。
          </div>
        </div>
      ) : (
        <div className="result-empty">
          身長・体重・年齢を入力すると、1日の目標カロリー・PFCを計算します
        </div>
      )}
    </div>
  );
}
