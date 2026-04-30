import type { AlertEntry } from "@/hooks/useArduinoSerial";
import { AlertTriangle, Info, ShieldAlert } from "lucide-react";

interface Props { alerts: AlertEntry[]; onClear: () => void }

export function AlertLog({ alerts, onClear }: Props) {
  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <div className="font-mono text-xs uppercase tracking-widest text-muted-foreground">
          Event Log
        </div>
        <button
          onClick={onClear}
          className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground hover:text-foreground transition"
        >
          Clear
        </button>
      </div>
      <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[260px]">
        {alerts.length === 0 && (
          <div className="text-center text-sm text-muted-foreground font-mono py-8">
            No events yet
          </div>
        )}
        {alerts.map((a) => {
          const Icon = a.level === "danger" ? ShieldAlert : a.level === "warn" ? AlertTriangle : Info;
          const color =
            a.level === "danger" ? "var(--danger)" :
            a.level === "warn"   ? "var(--warn)"   :
                                   "var(--cyan)";
          return (
            <div
              key={a.id}
              className="flex items-start gap-3 rounded-md border bg-secondary/30 px-3 py-2"
              style={{ borderColor: `${color}40` }}
            >
              <Icon className="h-4 w-4 mt-0.5 shrink-0" style={{ color }} />
              <div className="flex-1 min-w-0">
                <div className="font-mono text-sm truncate" style={{ color }}>{a.text}</div>
                <div className="font-mono text-[10px] text-muted-foreground">
                  {new Date(a.ts).toLocaleTimeString()}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
