import { useCallback, useEffect, useRef, useState } from "react";

export type Zone = "safe" | "warning" | "emergency" | "error" | "idle";

export interface Telemetry {
  distance: number | null;     // cm, null when sensor error
  zone: Zone;
  motors: "moving" | "stopped";
  led: boolean;
  buzzer: boolean;
  message: string;
  ts: number;
}

export interface AlertEntry {
  id: number;
  level: "info" | "warn" | "danger";
  text: string;
  ts: number;
}

const INITIAL: Telemetry = {
  distance: null,
  zone: "idle",
  motors: "stopped",
  led: false,
  buzzer: false,
  message: "Awaiting connection",
  ts: Date.now(),
};

// Web Serial API minimal types (avoid bringing in @types/w3c-web-serial)
type SerialPort = {
  open: (options: { baudRate: number }) => Promise<void>;
  close: () => Promise<void>;
  readable: ReadableStream<Uint8Array> | null;
};
type NavigatorSerial = {
  serial?: { requestPort: () => Promise<SerialPort> };
};

export function useArduinoSerial() {
  const [supported, setSupported] = useState(false);
  const [connected, setConnected] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [telemetry, setTelemetry] = useState<Telemetry>(INITIAL);
  const [history, setHistory] = useState<{ t: number; distance: number }[]>([]);
  const [alerts, setAlerts] = useState<AlertEntry[]>([]);
  const [demoMode, setDemoMode] = useState(false);

  const portRef = useRef<SerialPort | null>(null);
  const readerRef = useRef<ReadableStreamDefaultReader<Uint8Array> | null>(null);
  const bufferRef = useRef("");
  const alertIdRef = useRef(0);
  const lastZoneRef = useRef<Zone>("idle");
  const stopRef = useRef(false);

  useEffect(() => {
    if (typeof navigator !== "undefined") {
      setSupported(!!(navigator as unknown as NavigatorSerial).serial);
    }
  }, []);

  const pushAlert = useCallback((level: AlertEntry["level"], text: string) => {
    setAlerts((prev) => {
      const entry: AlertEntry = { id: ++alertIdRef.current, level, text, ts: Date.now() };
      return [entry, ...prev].slice(0, 30);
    });
  }, []);

  const updateFromLine = useCallback(
    (line: string) => {
      const trimmed = line.trim();
      if (!trimmed) return;

      setTelemetry((prev) => {
        let next: Telemetry = { ...prev, ts: Date.now(), message: trimmed };

        const distMatch = trimmed.match(/Distance:\s*(-?\d+(?:\.\d+)?)\s*cm/i);
        if (distMatch) {
          const d = parseFloat(distMatch[1]);
          next.distance = d < 0 ? null : d;
          if (d >= 0) {
            setHistory((h) =>
              [...h, { t: Date.now(), distance: d }].slice(-60),
            );
          }
        }

        if (/EMERGENCY BRAKE/i.test(trimmed)) {
          next.zone = "emergency";
          next.motors = "stopped";
          next.led = true;
          next.buzzer = true;
        } else if (/Warning/i.test(trimmed)) {
          next.zone = "warning";
          next.motors = "stopped";
          next.led = true;
          next.buzzer = true;
        } else if (/No echo/i.test(trimmed)) {
          next.zone = "error";
          next.motors = "stopped";
          next.led = false;
          next.buzzer = false;
          next.distance = null;
        } else if (/Path Clear/i.test(trimmed)) {
          next.zone = "safe";
          next.motors = "moving";
          next.led = false;
          next.buzzer = false;
        }

        if (next.zone !== lastZoneRef.current && next.zone !== "idle") {
          lastZoneRef.current = next.zone;
          if (next.zone === "emergency")
            pushAlert("danger", `Emergency brake @ ${next.distance ?? "?"} cm`);
          else if (next.zone === "warning")
            pushAlert("warn", `Warning zone @ ${next.distance ?? "?"} cm`);
          else if (next.zone === "error")
            pushAlert("warn", "Sensor: no echo detected");
          else if (next.zone === "safe") pushAlert("info", "Path clear — moving forward");
        }

        return next;
      });
    },
    [pushAlert],
  );

  const disconnect = useCallback(async () => {
    stopRef.current = true;
    try {
      await readerRef.current?.cancel();
    } catch { /* ignore */ }
    try {
      await portRef.current?.close();
    } catch { /* ignore */ }
    readerRef.current = null;
    portRef.current = null;
    setConnected(false);
    setTelemetry((p) => ({ ...p, message: "Disconnected", zone: "idle" }));
  }, []);

  const connect = useCallback(async () => {
    setError(null);
    const nav = navigator as unknown as NavigatorSerial;
    if (!nav.serial) {
      setError("Web Serial API not supported. Use Chrome/Edge on desktop.");
      return;
    }
    try {
      setConnecting(true);
      const port = await nav.serial.requestPort();
      await port.open({ baudRate: 9600 });
      portRef.current = port;
      setConnected(true);
      setDemoMode(false);
      stopRef.current = false;
      pushAlert("info", "Connected to Arduino @ 9600 baud");

      const decoder = new TextDecoder();
      const stream = port.readable;
      if (!stream) throw new Error("No readable stream");
      const reader = stream.getReader();
      readerRef.current = reader;

      (async () => {
        try {
          while (!stopRef.current) {
            const { value, done } = await reader.read();
            if (done) break;
            if (value) {
              bufferRef.current += decoder.decode(value, { stream: true });
              const lines = bufferRef.current.split(/\r?\n/);
              bufferRef.current = lines.pop() ?? "";
              for (const l of lines) updateFromLine(l);
            }
          }
        } catch (e) {
          if (!stopRef.current) {
            setError((e as Error).message);
            pushAlert("danger", `Read error: ${(e as Error).message}`);
          }
        } finally {
          try { reader.releaseLock(); } catch { /* ignore */ }
          setConnected(false);
        }
      })();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setConnecting(false);
    }
  }, [pushAlert, updateFromLine]);

  // Demo mode: simulate Arduino output
  useEffect(() => {
    if (!demoMode) return;
    let t = 0;
    const id = setInterval(() => {
      t += 1;
      // distance oscillates 5..120 cm
      const d = Math.max(5, Math.round(60 + Math.sin(t / 5) * 55 + (Math.random() - 0.5) * 6));
      updateFromLine(`Distance: ${d} cm`);
      if (d < 15) updateFromLine("EMERGENCY BRAKE!");
      else if (d < 30) updateFromLine("Warning! Object nearby");
      else updateFromLine("Path Clear");
    }, 500);
    return () => clearInterval(id);
  }, [demoMode, updateFromLine]);

  const startDemo = useCallback(() => {
    if (connected) return;
    setDemoMode(true);
    pushAlert("info", "Demo mode started (simulated telemetry)");
  }, [connected, pushAlert]);

  const stopDemo = useCallback(() => {
    setDemoMode(false);
    pushAlert("info", "Demo mode stopped");
    setTelemetry((p) => ({ ...p, zone: "idle", message: "Idle" }));
  }, [pushAlert]);

  const clearAlerts = useCallback(() => setAlerts([]), []);

  return {
    supported, connected, connecting, error,
    telemetry, history, alerts,
    demoMode,
    connect, disconnect, startDemo, stopDemo, clearAlerts,
  };
}
