import type { DiaryEntry, GoalPhase, Targets } from "../types";
import { NutrientMeter } from "./NutrientMeter";

interface Props {
  entries: DiaryEntry[];
  targets: Targets;
  goalPhase: GoalPhase;
  selectedDate: string;
  onSelectDate: (date: string) => void;
  days?: number;
}

const WEEKDAYS = ["日", "月", "火", "水", "木", "金", "土"];

function lastNDates(n: number): string[] {
  const out: string[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    out.push(`${y}-${m}-${day}`);
  }
  return out;
}

function formatDayLabel(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return `${dateStr.slice(5, 7)}/${dateStr.slice(8, 10)} (${WEEKDAYS[d.getDay()]})`;
}

export function PfcHistory({
  entries,
  targets,
  goalPhase,
  selectedDate,
  onSelectDate,
  days = 7,
}: Props) {
  const dates = lastNDates(days).reverse();

  return (
    <div className="pfc-history">
      <div className="field-label">日別のPFC不足チェック(直近{days}日)</div>
      <div className="pfc-history-list">
        {dates.map((date) => {
          const dayEntries = entries.filter((e) => e.date === date);
          const totals = dayEntries.reduce(
            (acc, e) => ({
              proteinG: acc.proteinG + e.proteinG,
              fatG: acc.fatG + e.fatG,
              carbG: acc.carbG + e.carbG,
            }),
            { proteinG: 0, fatG: 0, carbG: 0 },
          );
          const isSelected = date === selectedDate;
          const hasRecord = dayEntries.length > 0;

          return (
            <div
              key={date}
              className={`pfc-history-day ${isSelected ? "pfc-history-day-active" : ""}`}
            >
              <button
                type="button"
                className="pfc-history-day-header"
                onClick={() => onSelectDate(date)}
              >
                <span>{formatDayLabel(date)}</span>
                {!hasRecord ? <span className="pfc-history-empty-tag">記録なし</span> : null}
              </button>
              <NutrientMeter
                label="P"
                current={totals.proteinG}
                target={targets.proteinG}
                unit="g"
                compact
              />
              <NutrientMeter
                label="F"
                current={totals.fatG}
                target={targets.fatG}
                unit="g"
                warnOnOver={goalPhase !== "bulk"}
                compact
              />
              <NutrientMeter
                label="C"
                current={totals.carbG}
                target={targets.carbG}
                unit="g"
                warnOnOver
                compact
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
