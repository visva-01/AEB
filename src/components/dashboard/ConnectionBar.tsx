import { Plug, PlugZap, PlayCircle, StopCircle, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  supported: boolean;
  connected: boolean;
  connecting: boolean;
  demoMode: boolean;
  error: string | null;
  onConnect: () => void;
  onDisconnect: () => void;
  onStartDemo: () => void;
  onStopDemo: () => void;
}

export function ConnectionBar(p: Props) {
  const status = p.connected ? "LIVE" : p.demoMode ? "DEMO" : "OFFLINE";
  const color = p.connected ? "var(--lime)" : p.demoMode ? "var(--warn)" : "var(--muted-foreground)";

  return (
    <div className="panel flex flex-wrap items-center justify-between gap-4 p-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div
            className="h-2.5 w-2.5 rounded-full"
            style={{
              background: color,
              boxShadow: `0 0 10px ${color}`,
              animation: p.connected || p.demoMode ? "blink 1.2s steps(1) infinite" : "none",
            }}
          />
          <Radio className="h-4 w-4" style={{ color }} />
          <span className="font-mono text-xs uppercase tracking-[0.25em]" style={{ color }}>
            {status}
          </span>
        </div>
        <div className="hidden md:block font-mono text-xs text-muted-foreground">
          AEB · Ultrasonic HC-SR04 · 9600 baud
        </div>
      </div>

      <div className="flex items-center gap-2">
        {!p.connected ? (
          <Button
            onClick={p.onConnect}
            disabled={!p.supported || p.connecting}
            className="bg-cyan text-primary-foreground hover:opacity-90 glow-cyan font-mono text-xs uppercase tracking-widest"
          >
            <PlugZap className="h-4 w-4" />
            {p.connecting ? "Connecting…" : "Connect Arduino"}
          </Button>
        ) : (
          <Button
            onClick={p.onDisconnect}
            variant="outline"
            className="font-mono text-xs uppercase tracking-widest"
          >
            <Plug className="h-4 w-4" /> Disconnect
          </Button>
        )}
        {!p.demoMode ? (
          <Button
            onClick={p.onStartDemo}
            disabled={p.connected}
            variant="outline"
            className="font-mono text-xs uppercase tracking-widest"
          >
            <PlayCircle className="h-4 w-4" /> Demo
          </Button>
        ) : (
          <Button
            onClick={p.onStopDemo}
            variant="outline"
            className="font-mono text-xs uppercase tracking-widest"
          >
            <StopCircle className="h-4 w-4" /> Stop Demo
          </Button>
        )}
      </div>

      {!p.supported && (
        <div className="w-full font-mono text-[11px] text-warn">
          ⚠ Web Serial not supported in this browser. Open in Chrome or Edge on desktop to connect to USB.
        </div>
      )}
      {p.error && (
        <div className="w-full font-mono text-[11px] text-danger">⚠ {p.error}</div>
      )}
    </div>
  );
}
