interface Props {
  label: string;
  current: number;
  target: number;
  unit: string;
  warnOnOver?: boolean;
  compact?: boolean;
}

export function NutrientMeter({
  label,
  current,
  target,
  unit,
  warnOnOver,
  compact,
}: Props) {
  const pct = target > 0 ? Math.min(100, (current / target) * 100) : 0;
  const remaining = Math.max(0, Math.round(target - current));
  const overshoot = Math.max(0, Math.round(current - target));
  const isOver = current > target;
  const fillClass = isOver && warnOnOver ? "meter-fill-warn" : "meter-fill";
  const note = isOver
    ? `+${overshoot}${unit}`
    : remaining > 0
      ? `残り ${remaining}${unit}`
      : "達成";

  if (compact) {
    return (
      <div className="nutrient-meter nutrient-meter-compact">
        <div className="nutrient-meter-head">
          <span className="nutrient-meter-label">{label}</span>
          <span className="nutrient-meter-value">
            {Math.round(current)}/{Math.round(target)}
            {unit} ・ {note}
          </span>
        </div>
        <div className="nutrient-meter-track nutrient-meter-track-thin">
          <div className={fillClass} style={{ width: `${pct}%` }} />
        </div>
      </div>
    );
  }

  return (
    <div className="nutrient-meter">
      <div className="nutrient-meter-head">
        <span className="nutrient-meter-label">{label}</span>
        <span className="nutrient-meter-value">
          {Math.round(current)}/{Math.round(target)}
          {unit}
        </span>
      </div>
      <div className="nutrient-meter-track">
        <div className={fillClass} style={{ width: `${pct}%` }} />
      </div>
      <div className="nutrient-meter-note">{note}</div>
    </div>
  );
}
