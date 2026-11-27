import type { CSSProperties } from 'react';

interface M3SliderProps {
  label: string;
  hint?: string;
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (val: number) => void;
}

export function M3Slider({
  label,
  hint,
  value,
  min = 0,
  max = 1,
  step = 0.01,
  onChange,
}: M3SliderProps) {
  const pct = Math.max(0, Math.min(100, ((value - min) / (max - min)) * 100));
  const style = { '--fill': `${pct.toFixed(1)}%` } as CSSProperties;

  return (
    <label className="block space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-medium text-[var(--md-ink)]">
          {label}
          {hint && <span className="ml-1.5 font-normal text-[var(--md-muted)]">{hint}</span>}
        </span>
        <span className="tabular-nums text-[var(--md-muted)]">{Math.round(pct)}%</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={style}
        onChange={(e) => onChange(parseFloat(e.target.value))}
        className="ui-slider"
      />
    </label>
  );
}
