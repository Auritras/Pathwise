"use client";
import { useState } from "react";

export async function ai(action, payload) {
  const res = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action, ...payload }),
  });
  const data = await res.json().catch(() => ({ error: "Bad response from server" }));
  if (!res.ok || data.error) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}

/** Runs an AI action with loading + error state. */
export function useAI() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const run = async (action, payload) => {
    setLoading(true);
    setError("");
    try {
      return await ai(action, payload);
    } catch (e) {
      setError(e.message);
      return null;
    } finally {
      setLoading(false);
    }
  };
  return { run, loading, error, setError };
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-accent text-white hover:bg-[#184d40] disabled:bg-muted/40",
    ghost: "bg-transparent text-ink border border-line hover:bg-card disabled:opacity-50",
    soft: "bg-accent-soft text-accent hover:bg-[#cfe3d9] disabled:opacity-50",
  };
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-colors disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** Renders `inline code` and ```blocks``` from AI text. */
export function Rich({ text }) {
  const parts = String(text ?? "").split(/(```[\s\S]*?```|`[^`\n]+`)/g);
  return parts.map((p, i) =>
    p.startsWith("```") ? (
      <pre key={i} className="my-2 overflow-x-auto rounded-lg bg-ink p-3 font-mono text-[13px] text-paper">{p.replace(/^```\w*\n?|```$/g, "")}</pre>
    ) : p.startsWith("`") && p.endsWith("`") && p.length > 1 ? (
      <code key={i} className="rounded bg-paper px-1 py-0.5 font-mono text-[0.9em]">{p.slice(1, -1)}</code>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}

export function Card({ children, className = "" }) {
  return <div className={`rounded-2xl border border-line bg-card p-5 sm:p-6 ${className}`}>{children}</div>;
}

export function Tag({ children, tone = "plain" }) {
  const tones = {
    plain: "bg-paper text-ink border-line",
    good: "bg-accent-soft text-accent border-transparent",
    warn: "bg-marker-soft text-[#8a5a12] border-transparent",
    bad: "bg-danger-soft text-danger border-transparent",
  };
  return <span className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>;
}

export function Spinner({ label }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent" />
      {label}
    </div>
  );
}

export function Thinking({ lines }) {
  return (
    <Card className="flex flex-col gap-3">
      <Spinner label={lines[0]} />
      {lines.slice(1).map((l) => (
        <p key={l} className="pl-7 text-xs text-muted">{l}</p>
      ))}
    </Card>
  );
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-danger/30 bg-danger-soft px-4 py-3 text-sm text-danger">
      <span>{error}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-medium underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}

export function SectionHeader({ eyebrow, title, children }) {
  return (
    <div className="mb-6">
      <p className="mb-1 text-xs font-medium text-accent">{eyebrow}</p>
      <h1 className="font-display text-3xl sm:text-4xl">{title}</h1>
      {children && <p className="mt-2 max-w-2xl text-muted">{children}</p>}
    </div>
  );
}

export function Meter({ value, max = 100, tone = "accent" }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const color = tone === "marker" ? "bg-marker" : tone === "danger" ? "bg-danger" : "bg-accent";
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-line">
      <div className={`h-full rounded-full ${color} transition-all duration-500`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Ring({ value, size = 120, label }) {
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  const off = c - (Math.max(0, Math.min(100, value)) / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-line)" strokeWidth="10" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="var(--color-accent)"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={off}
          style={{ transition: "stroke-dashoffset .8s ease" }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-3xl">{Math.round(value)}</div>
        {label && <div className="text-[11px] text-muted">{label}</div>}
      </div>
    </div>
  );
}
