import type { DiaryEntry, GoalPhase } from "../types";

interface Props {
  entries: DiaryEntry[];
  targetCalories: number;
  goalPhase: GoalPhase;
  days?: number;
}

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

function isBadDirection(goalPhase: GoalPhase, deviation: number, target: number): boolean {
  const threshold = target * 0.1;
  if (goalPhase === "cut") return deviation > threshold;
  if (goalPhase === "bulk") return deviation < -threshold;
  return Math.abs(deviation) > threshold;
}

export function TrendChart({ entries, targetCalories, goalPhase, days = 7 }: Props) {
  const dates = lastNDates(days);
  const totalsByDate = new Map<string, number>();
  for (const d of dates) totalsByDate.set(d, 0);
  for (const e of entries) {
    if (totalsByDate.has(e.date)) {
      totalsByDate.set(e.date, (totalsByDate.get(e.date) ?? 0) + e.calories);
    }
  }

  const values = dates.map((d) => totalsByDate.get(d) ?? 0);
  const maxValue = Math.max(targetCalories, ...values, 1) * 1.15;

  const width = 100;
  const height = 46;
  const barGap = 2;
  const barWidth = width / days - barGap;
  const targetY = height - (targetCalories / maxValue) * height;

  return (
    <div className="trend-chart">
      <div className="field-label">直近{days}日のカロリー推移</div>
      <svg viewBox={`0 0 ${width} ${height + 14}`} className="trend-chart-svg" preserveAspectRatio="none">
        <line
          x1={0}
          y1={targetY}
          x2={width}
          y2={targetY}
          className="trend-target-line"
        />
        {values.map((v, i) => {
          const barHeight = (v / maxValue) * height;
          const x = i * (width / days) + barGap / 2;
          const y = height - barHeight;
          const bad = v > 0 && isBadDirection(goalPhase, v - targetCalories, targetCalories);
          const dateLabel = dates[i].slice(8, 10);
          return (
            <g key={dates[i]}>
              <rect
                x={x}
                y={y}
                width={Math.max(0, barWidth)}
                height={Math.max(0, barHeight)}
                rx={1}
                className={bad ? "trend-bar-warn" : "trend-bar"}
              />
              <text
                x={x + barWidth / 2}
                y={height + 9}
                textAnchor="middle"
                className="trend-day-label"
              >
                {dateLabel}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="trend-chart-legend">
        <span className="legend-dot legend-dot-accent" />
        目標に近い日
        <span className="legend-dot legend-dot-warn" />
        目標から外れた日
        <span className="legend-dot legend-dot-line" />
        目標ライン
      </div>
    </div>
  );
}
