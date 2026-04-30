import type { Telemetry } from "@/hooks/useArduinoSerial";
import { Activity, Bell, Cpu, Lightbulb, Volume2 } from "lucide-react";

interface Props { t: Telemetry }

function Indicator({
  label, on, color, icon: Icon, blink,
}: { label: string; on: boolean; color: string; icon: typeof Cpu; blink?: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div
        className={`relative flex h-14 w-14 items-center justify-center rounded-xl border transition-all ${
          on ? "bg-secondary/60" : "bg-secondary/20"
        }`}
        style={{
          borderColor: on ? color : "var(--border)",
          boxShadow: on ? `0 0 20px ${color}80, inset 0 0 12px ${color}40` : "none",
        }}
      >
        <Icon
          className={`h-6 w-6 ${blink && on ? "animate-blink" : ""}`}
          style={{ color: on ? color : "var(--muted-foreground)" }}
        />
      </div>
      <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

export function StatusCore({ t }: Props) {
  const motorOn = t.motors === "moving";
  const motorColor = motorOn ? "var(--lime)" : "var(--muted-foreground)";
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      <Indicator label="Motors" on={motorOn} color={motorColor} icon={Cpu} />
      <Indicator label="LED" on={t.led} color="var(--warn)" icon={Lightbulb} blink />
      <Indicator label="Buzzer" on={t.buzzer} color="var(--danger)" icon={Volume2} blink />
      <Indicator label="Signal" on={true} color="var(--cyan)" icon={Activity} />
    </div>
  );
}

export function ZoneBanner({ t }: Props) {
  const map = {
    emergency: { color: "var(--danger)", text: "EMERGENCY BRAKE ENGAGED", sub: "Object < 15 cm" },
    warning:   { color: "var(--warn)",   text: "PROXIMITY WARNING",       sub: "Object < 30 cm" },
    safe:      { color: "var(--lime)",   text: "PATH CLEAR",              sub: "Forward motion" },
    error:     { color: "var(--muted-foreground)", text: "SENSOR ERROR",  sub: "No echo detected" },
    idle:      { color: "var(--cyan)",   text: "STANDBY",                 sub: "Awaiting telemetry" },
  }[t.zone];

  const pulsing = t.zone === "emergency";

  return (
    <div
      className={`panel flex items-center justify-between gap-4 p-5 ${pulsing ? "animate-pulse-danger" : ""}`}
      style={{ borderColor: map.color }}
    >
      <div className="flex items-center gap-4">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-full"
          style={{ background: `${map.color}20`, border: `2px solid ${map.color}` }}
        >
          <Bell className="h-6 w-6" style={{ color: map.color }} />
        </div>
        <div>
          <div className="font-mono text-xl font-bold tracking-wider" style={{ color: map.color }}>
            {map.text}
          </div>
          <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
            {map.sub}
          </div>
        </div>
      </div>
      <div className="font-mono text-xs text-muted-foreground hidden sm:block">
        {new Date(t.ts).toLocaleTimeString()}
      </div>
    </div>
  );
}
