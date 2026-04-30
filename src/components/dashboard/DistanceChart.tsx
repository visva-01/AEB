import { Area, AreaChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

interface Props { data: { t: number; distance: number }[] }

export function DistanceChart({ data }: Props) {
  const formatted = data.map((d) => ({ ...d, time: new Date(d.t).toLocaleTimeString() }));
  return (
    <div className="h-[240px] w-full">
      <ResponsiveContainer>
        <AreaChart data={formatted} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
          <defs>
            <linearGradient id="distFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--cyan)" stopOpacity={0.6} />
              <stop offset="100%" stopColor="var(--cyan)" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis dataKey="time" hide />
          <YAxis
            domain={[0, 150]}
            tick={{ fill: "var(--muted-foreground)", fontSize: 10, fontFamily: "monospace" }}
            tickLine={false}
            axisLine={false}
            width={40}
            unit=" cm"
          />
          <ReferenceLine y={30} stroke="var(--warn)" strokeDasharray="3 3" strokeOpacity={0.7} />
          <ReferenceLine y={15} stroke="var(--danger)" strokeDasharray="3 3" strokeOpacity={0.7} />
          <Tooltip
            contentStyle={{
              background: "var(--card)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              fontFamily: "monospace",
              fontSize: 12,
            }}
            labelStyle={{ color: "var(--muted-foreground)" }}
            formatter={(v: number) => [`${v} cm`, "Distance"]}
          />
          <Area
            type="monotone"
            dataKey="distance"
            stroke="var(--cyan)"
            strokeWidth={2}
            fill="url(#distFill)"
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
