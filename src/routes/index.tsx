import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { Car, Gauge, Waves } from "lucide-react";
import { useArduinoSerial } from "@/hooks/useArduinoSerial";
import { ConnectionBar } from "@/components/dashboard/ConnectionBar";
import { DistanceRadar } from "@/components/dashboard/DistanceRadar";
import { StatusCore, ZoneBanner } from "@/components/dashboard/StatusCore";
import { DistanceChart } from "@/components/dashboard/DistanceChart";
import { AlertLog } from "@/components/dashboard/AlertLog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AEB Cockpit · IoT Car Monitoring" },
      { name: "description", content: "Live cockpit dashboard for an Arduino Automatic Emergency Braking system with ultrasonic distance sensing." },
    ],
  }),
  component: Dashboard,
});

function StatTile({ label, value, unit, color = "var(--cyan)" }: { label: string; value: string | number; unit?: string; color?: string }) {
  return (
    <div className="panel p-4">
      <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {label}
      </div>
      <div className="mt-2 flex items-baseline gap-1">
        <span className="font-mono text-2xl font-bold tabular-nums" style={{ color }}>
          {value}
        </span>
        {unit && <span className="font-mono text-xs text-muted-foreground">{unit}</span>}
      </div>
    </div>
  );
}

function Dashboard() {
  const arduino = useArduinoSerial();
  const { telemetry, history, alerts } = arduino;

  const stats = useMemo(() => {
    if (history.length === 0) return { min: 0, max: 0, avg: 0, samples: 0, brakes: 0 };
    const ds = history.map((h) => h.distance);
    return {
      min: Math.round(Math.min(...ds)),
      max: Math.round(Math.max(...ds)),
      avg: Math.round(ds.reduce((a, b) => a + b, 0) / ds.length),
      samples: history.length,
      brakes: alerts.filter((a) => a.level === "danger").length,
    };
  }, [history, alerts]);

  return (
    <div className="relative z-10 min-h-screen px-4 py-6 sm:px-8 sm:py-8 max-w-[1400px] mx-auto">
      {/* Header */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-cyan/40 glow-cyan" style={{ background: "var(--gradient-cyan)" }}>
            <Car className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-mono text-lg sm:text-xl font-bold tracking-[0.2em] text-cyan">
              AEB · COCKPIT
            </h1>
            <p className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Automatic Emergency Braking · Telemetry v1.0
            </p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-2 font-mono text-xs text-muted-foreground">
          <Waves className="h-4 w-4" />
          HC-SR04 · L298N · Arduino UNO
        </div>
      </header>

      <ConnectionBar
        supported={arduino.supported}
        connected={arduino.connected}
        connecting={arduino.connecting}
        demoMode={arduino.demoMode}
        error={arduino.error}
        onConnect={arduino.connect}
        onDisconnect={arduino.disconnect}
        onStartDemo={arduino.startDemo}
        onStopDemo={arduino.stopDemo}
      />

      <div className="mt-4">
        <ZoneBanner t={telemetry} />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        {/* Radar */}
        <div className="panel p-6 flex flex-col items-center justify-center lg:col-span-1">
          <DistanceRadar distance={telemetry.distance} zone={telemetry.zone} />
          <div className="mt-6 w-full">
            <StatusCore t={telemetry} />
          </div>
        </div>

        {/* Chart + stats */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="panel p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Gauge className="h-4 w-4 text-cyan" />
                <span className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
                  Distance · Last 60 samples
                </span>
              </div>
              <div className="flex items-center gap-3 font-mono text-[10px]">
                <span className="flex items-center gap-1 text-warn"><span className="h-2 w-2 rounded-full bg-warn" /> 30 cm warn</span>
                <span className="flex items-center gap-1 text-danger"><span className="h-2 w-2 rounded-full bg-danger" /> 15 cm brake</span>
              </div>
            </div>
            <DistanceChart data={history} />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatTile label="Min" value={stats.min} unit="cm" color="var(--danger)" />
            <StatTile label="Avg" value={stats.avg} unit="cm" color="var(--cyan)" />
            <StatTile label="Max" value={stats.max} unit="cm" color="var(--lime)" />
            <StatTile label="Brakes" value={stats.brakes} color="var(--warn)" />
          </div>
        </div>
      </div>

      {/* Bottom row */}
      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="panel p-5 lg:col-span-2">
          <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground mb-2">
            Serial Monitor
          </div>
          <div className="font-mono text-sm bg-background/50 border border-border rounded-md px-3 py-2 min-h-[60px] text-cyan">
            <span className="text-muted-foreground">{">"} </span>
            {telemetry.message}
          </div>
          <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Last update</div>
              <div className="font-mono text-sm">{new Date(telemetry.ts).toLocaleTimeString()}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Samples</div>
              <div className="font-mono text-sm text-cyan">{stats.samples}</div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Motor</div>
              <div className="font-mono text-sm" style={{ color: telemetry.motors === "moving" ? "var(--lime)" : "var(--muted-foreground)" }}>
                {telemetry.motors.toUpperCase()}
              </div>
            </div>
            <div>
              <div className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">Zone</div>
              <div className="font-mono text-sm uppercase">{telemetry.zone}</div>
            </div>
          </div>
        </div>

        <div className="panel p-5">
          <AlertLog alerts={alerts} onClear={arduino.clearAlerts} />
        </div>
      </div>

      <footer className="mt-8 text-center font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        Web Serial API · Direct USB connection · No cloud required
      </footer>
    </div>
  );
}
