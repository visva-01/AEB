import { useMemo } from "react";
import type { Zone } from "@/hooks/useArduinoSerial";

interface Props {
  distance: number | null;
  zone: Zone;
  max?: number;
}

export function DistanceRadar({ distance, zone, max = 150 }: Props) {
  const pct = useMemo(() => {
    if (distance == null) return 0;
    return Math.min(1, Math.max(0, distance / max));
  }, [distance, max]);

  const size = 280;
  const stroke = 14;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const dash = c * pct;

  const color =
    zone === "emergency" ? "var(--danger)" :
    zone === "warning"   ? "var(--warn)"   :
    zone === "error"     ? "var(--muted-foreground)" :
                           "var(--cyan)";

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* sweeping radar line */}
      <div
        className="absolute inset-6 rounded-full animate-scan opacity-40"
        style={{
          background: `conic-gradient(from 0deg, transparent 0deg, ${color} 60deg, transparent 90deg)`,
          filter: "blur(2px)",
        }}
      />
      {/* concentric rings */}
      <svg width={size} height={size} className="absolute inset-0">
        {[0.33, 0.66, 1].map((m) => (
          <circle
            key={m}
            cx={size / 2}
            cy={size / 2}
            r={r * m}
            fill="none"
            stroke="var(--cyan)"
            strokeOpacity={0.15}
            strokeWidth={1}
          />
        ))}
        {/* track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--secondary)"
          strokeWidth={stroke}
          strokeOpacity={0.5}
        />
        {/* progress */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${c - dash}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{
            transition: "stroke-dasharray 0.3s ease, stroke 0.3s ease",
            filter: `drop-shadow(0 0 8px ${color})`,
          }}
        />
      </svg>

      <div className="relative z-10 flex flex-col items-center">
        <div className="text-xs font-mono uppercase tracking-[0.3em] text-muted-foreground">
          Distance
        </div>
        <div
          className="font-mono text-7xl font-bold tabular-nums leading-none mt-2"
          style={{ color, textShadow: `0 0 20px ${color}` }}
        >
          {distance == null ? "—" : Math.round(distance)}
        </div>
        <div className="text-sm font-mono text-muted-foreground mt-1">cm</div>
        <div
          className="mt-3 px-3 py-1 rounded-full text-[10px] font-mono uppercase tracking-widest border"
          style={{ color, borderColor: color }}
        >
          {zone}
        </div>
      </div>
    </div>
  );
}
