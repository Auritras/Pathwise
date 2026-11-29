"use client";
import { useEffect, useRef, useState } from "react";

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

const reduced = () => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** Animates a number from 0 (or its previous value) to `value`. */
export function useCountUp(value, ms = 900) {
  const [n, setN] = useState(reduced() ? value : 0);
  const from = useRef(0);
  useEffect(() => {
    if (reduced()) return setN(value);
    const start = performance.now();
    const a = from.current;
    let raf;
    const tick = (t) => {
      const p = Math.min(1, (t - start) / ms);
      const e = 1 - Math.pow(1 - p, 3);
      setN(a + (value - a) * e);
      if (p < 1) raf = requestAnimationFrame(tick);
      else from.current = value;
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, ms]);
  return n;
}

export function CountUp({ value, suffix = "", ms }) {
  const n = useCountUp(+value || 0, ms);
  return (
    <span className="tabular-nums">
      {Math.round(n)}
      {suffix}
    </span>
  );
}

export function Button({ children, variant = "primary", className = "", ...props }) {
  const styles = {
    primary: "bg-accent text-white hover:bg-accent-deep",
    ghost: "bg-card text-ink hover:bg-paper",
    soft: "bg-marker text-ink hover:bg-[#bbd84a]",
    dark: "bg-ink text-paper",
  };
  return (
    <button
      className={`press inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed ${styles[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

/** A printed sheet. Pass `i` to deal it in with a stagger. */
export function Card({ children, className = "", i, style, ...rest }) {
  const deal = i !== undefined;
  return (
    <div className={`sheet p-5 sm:p-6 ${deal ? "deal-in" : ""} ${className}`} style={deal ? { "--i": i, ...style } : style} {...rest}>
      {children}
    </div>
  );
}

export function Tag({ children, tone = "plain" }) {
  const tones = {
    plain: "bg-card text-ink",
    good: "bg-marker text-ink",
    warn: "bg-[#fbe6c0] text-[#6b4205]",
    bad: "bg-danger-soft text-danger",
    ink: "bg-ink text-paper",
  };
  return <span className={`inline-block rounded-full border-[1.5px] border-ink px-2.5 py-0.5 text-xs font-semibold ${tones[tone]}`}>{children}</span>;
}

export function Spinner({ label }) {
  return (
    <div className="flex items-center gap-3 text-sm text-muted" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-line border-t-accent" />
      {label}
    </div>
  );
}

/** Loading state: a walker travels a dashed trail while status lines appear one by one. */
export function Thinking({ lines }) {
  const d = "M 10 46 C 60 46, 70 12, 120 14 S 180 50, 230 30 S 290 8, 310 18";
  return (
    <Card className="page-in overflow-hidden">
      <svg viewBox="0 0 320 60" className="mb-4 h-16 w-full" aria-hidden>
        <path d={d} pathLength="1" fill="none" stroke="var(--color-line)" strokeWidth="3" strokeLinecap="round" />
        <path d={d} pathLength="1" fill="none" stroke="var(--color-accent)" strokeWidth="3" strokeLinecap="round" className="trail-walk" />
        <circle cx="310" cy="18" r="6" fill="var(--color-marker)" stroke="var(--color-ink)" strokeWidth="2" />
        <g className="walker" style={{ offsetPath: `path("${d}")` }}>
          <circle r="7" fill="var(--color-ink)" />
          <circle r="2.5" fill="var(--color-paper)" />
        </g>
      </svg>
      <div role="status" className="space-y-2">
        {lines.map((l, i) => (
          <p key={l} className={`line-in flex items-center gap-2 ${i === 0 ? "font-display text-lg" : "text-sm text-muted"}`} style={{ "--i": i }}>
            {i > 0 && <span className="h-1.5 w-1.5 rounded-full bg-accent" />}
            {l}
          </p>
        ))}
      </div>
    </Card>
  );
}

export function ErrorBox({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="drop-in flex flex-wrap items-center justify-between gap-3 rounded-xl border-2 border-danger bg-danger-soft px-4 py-3 text-sm text-danger">
      <span>{error}</span>
      {onRetry && (
        <button onClick={onRetry} className="font-semibold underline underline-offset-2">
          Try again
        </button>
      )}
    </div>
  );
}

export function SectionHeader({ eyebrow, title, children }) {
  return (
    <div className="page-in mb-6">
      <p className="mb-2 inline-block rounded-full border-2 border-ink bg-card px-3 py-0.5 text-xs font-bold">{eyebrow}</p>
      <h1 className={`font-display font-extrabold leading-[1.08] ${typeof title === "string" && title.length > 55 ? "text-2xl sm:text-3xl" : "text-3xl sm:text-5xl"}`}>{title}</h1>
      {children && <p className="mt-3 max-w-2xl text-[15px] font-medium text-ink/90">{children}</p>}
    </div>
  );
}

export function Meter({ value, max = 100, tone = "accent", i = 0 }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  const color = tone === "marker" ? "bg-marker" : tone === "danger" ? "bg-danger" : "bg-accent";
  return (
    <div className="h-2.5 w-full overflow-hidden rounded-full border-[1.5px] border-ink bg-paper">
      <div key={pct} className={`bar-grow h-full ${color}`} style={{ width: `${pct}%`, "--i": i }} />
    </div>
  );
}

export function Ring({ value, size = 120, label }) {
  const r = (size - 16) / 2;
  const c = 2 * Math.PI * r;
  const shown = useCountUp(Math.max(0, Math.min(100, value)), 1200);
  const off = c - (shown / 100) * c;
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="var(--color-paper)" stroke="var(--color-ink)" strokeWidth="2" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-line)" strokeWidth="9" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--color-accent)" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={off} />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-4xl font-extrabold tabular-nums">{Math.round(shown)}</div>
        {label && <div className="text-[11px] font-medium text-muted">{label}</div>}
      </div>
    </div>
  );
}

/** A few confetti chips fly out from the centre of the parent. Re-mount (change key) to replay. */
export function Burst({ n = 12 }) {
  const colors = ["var(--color-accent)", "var(--color-marker)", "var(--color-danger)", "var(--color-ink)"];
  return (
    <span className="burst pointer-events-none absolute inset-0" aria-hidden>
      {Array.from({ length: n }, (_, k) => {
        const ang = (k / n) * Math.PI * 2;
        const dist = 40 + (k % 3) * 18;
        return (
          <i
            key={k}
            style={{ background: colors[k % colors.length], "--x": `${Math.cos(ang) * dist}px`, "--y": `${Math.sin(ang) * dist}px`, "--r": `${(k % 2 ? 1 : -1) * (180 + k * 20)}deg` }}
          />
        );
      })}
    </span>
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
