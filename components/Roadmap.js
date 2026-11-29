"use client";
import { useRef, useState } from "react";
import { Burst, Button, Card, CountUp, ErrorBox, Meter, SectionHeader, Spinner, Tag, useAI } from "./ui";

const TYPE_TONE = { learn: "plain", practice: "warn", build: "good" };

export function allTasks(plan) {
  return (plan?.phases || []).flatMap((p) => p.tasks.map((t) => ({ ...t, phase: p.weeks })));
}

export default function Roadmap({ s, update, go }) {
  const { plan, done, role, profile } = s;
  const [note, setNote] = useState("");
  const [celebrate, setCelebrate] = useState(null); // phase key that just completed
  const [changed, setChanged] = useState(() => new Set());
  const { run, loading, error } = useAI();
  const tasks = allTasks(plan);
  const doneCount = tasks.filter((t) => done[t.title]).length;
  const topRef = useRef(null);

  const toggle = (title, phase) => {
    const next = { ...done, [title]: !done[title] };
    update({ done: next });
    if (next[title] && phase.tasks.every((t) => next[t.title])) setCelebrate(phase.weeks + phase.focus);
  };

  const replan = async () => {
    const before = new Set(tasks.map((t) => t.title));
    const data = await run("replan", { profile, role, phases: plan.phases, done: tasks.filter((t) => done[t.title]).map((t) => t.title), feedback: note });
    if (data?.phases?.length) {
      const fresh = new Set(data.phases.flatMap((p) => p.tasks.map((t) => t.title)).filter((t) => !before.has(t)));
      setChanged(fresh);
      update({ plan: { ...plan, phases: data.phases }, replanMsg: data.message });
      setNote("");
      topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div>
      <div ref={topRef} className="scroll-mt-24" />
      <SectionHeader eyebrow={`Step 4 · Roadmap · ${profile.weeks} weeks at ${profile.hoursPerWeek} h/week`} title={`Your path to ${role.role}`}>
        Tick tasks off as you go. When you check in, Pathwise re-plans what's left around how you're actually doing.
      </SectionHeader>

      {s.replanMsg && (
        <div key={s.replanMsg} className="drop-in sheet mb-5 flex gap-3 bg-accent-soft p-4">
          <span className="stamp mt-0.5 h-fit shrink-0 rounded-md border-2 border-accent-deep px-2 py-0.5 text-[11px] font-extrabold text-accent-deep">RE-ROUTED</span>
          <p className="text-sm">{s.replanMsg}{changed.size > 0 && <b> {changed.size} new task{changed.size > 1 ? "s" : ""} highlighted below.</b>}</p>
        </div>
      )}

      <div className="mb-6 flex items-center gap-4">
        <div className="flex-1"><Meter value={doneCount} max={tasks.length || 1} /></div>
        <span className="font-display text-lg font-bold"><CountUp value={doneCount} />/{tasks.length}</span>
      </div>

      <ol className="relative space-y-5 pl-9">
        {/* the route: a dashed line that draws down the page */}
        <span aria-hidden className="route-draw absolute top-2 bottom-2 left-[11px] w-[3px] rounded bg-[repeating-linear-gradient(to_bottom,var(--color-ink)_0_10px,transparent_10px_16px)]" />
        {plan.phases.map((p, pi) => {
          const pd = p.tasks.filter((t) => done[t.title]).length;
          const complete = pd === p.tasks.length;
          const key = p.weeks + p.focus;
          return (
            <li key={key} className="relative">
              <span
                className={`absolute -left-9 top-5 flex h-[26px] w-[26px] items-center justify-center rounded-full border-[3px] border-ink text-[11px] font-extrabold transition-colors duration-500 ${
                  complete ? "bg-accent text-white" : pd ? "bg-marker" : "bg-card"
                }`}
              >
                {complete ? "✓" : pi + 1}
              </span>
              <Card i={pi} className={complete ? "bg-[#f1f1f7]" : ""}>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <Tag tone="ink">{p.weeks}</Tag>
                  <span className="text-xs font-semibold text-muted">{pd}/{p.tasks.length} done</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-bold leading-tight">{p.focus}</h3>
                <p className="mt-1 text-sm text-muted">{p.goal}</p>
                <ul className="mt-4 space-y-2">
                  {p.tasks.map((t) => {
                    const on = !!done[t.title];
                    return (
                      <li key={t.title} className={changed.has(t.title) ? "flash rounded-xl" : ""}>
                        <label
                          className={`group flex cursor-pointer gap-3 rounded-xl border-2 p-3 transition-all duration-200 ${
                            on ? "border-accent/40 bg-accent-soft/50" : "border-ink/15 bg-card hover:-translate-y-0.5 hover:border-ink hover:shadow-[3px_3px_0_0_var(--color-ink)]"
                          }`}
                        >
                          <input type="checkbox" checked={on} onChange={() => toggle(t.title, p)} className="peer sr-only" />
                          <span
                            className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 border-ink transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-accent ${
                              on ? "bg-accent" : "bg-card group-hover:bg-accent-soft"
                            }`}
                          >
                            {on && (
                              <svg viewBox="0 0 16 16" className="h-3.5 w-3.5">
                                <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="tick-path" />
                              </svg>
                            )}
                          </span>
                          <span className="flex-1">
                            <span className={`inline text-sm font-medium ${on ? "strike" : ""}`}>{t.title}</span>
                            {changed.has(t.title) && <span className="ml-2 rounded bg-marker px-1.5 py-0.5 text-[10px] font-bold">NEW</span>}
                            <span className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted">
                              <Tag tone={TYPE_TONE[t.type] || "plain"}>{t.type}</Tag>
                              <span className="font-semibold">~{t.hours} h</span>
                              {t.resource && <span>· {t.resource}</span>}
                            </span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                <div className="relative mt-4 flex flex-wrap items-center gap-3 border-t-2 border-dashed border-line pt-3 text-xs">
                  <span className="font-bold">Milestone:</span>
                  <span className="flex-1 text-muted">{p.milestone}</span>
                  {complete && (
                    <span key={celebrate === key ? "c" : "s"} className="relative">
                      <span className="stamp inline-block rounded-md border-[3px] border-accent px-2 py-0.5 text-xs font-extrabold tracking-wide text-accent">MILESTONE REACHED</span>
                      {celebrate === key && <Burst />}
                    </span>
                  )}
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      <Card i={plan.phases.length} className="mt-8 bg-paper">
        <h2 className="font-display text-2xl font-bold">Weekly check-in</h2>
        <p className="mb-3 text-sm text-muted">How's it going? Ahead, behind, stuck on something? Pathwise will re-route the rest of your plan.</p>
        <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Finished Python basics faster than expected, but statistics is confusing me." />
        <div className="mt-3"><ErrorBox error={error} onRetry={replan} /></div>
        <div className="mt-4 flex flex-wrap items-center justify-end gap-3">
          {loading ? <Spinner label="Re-routing around your progress…" /> : <Button onClick={replan}>Adapt my roadmap</Button>}
          <Button variant="ghost" onClick={() => go("projects")}>See projects →</Button>
        </div>
      </Card>
    </div>
  );
}
