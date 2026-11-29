"use client";
import { useState } from "react";
import { Button, Card, ErrorBox, Meter, SectionHeader, Spinner, Tag, useAI } from "./ui";

const TYPE_TONE = { learn: "plain", practice: "warn", build: "good" };

export function allTasks(plan) {
  return (plan?.phases || []).flatMap((p) => p.tasks.map((t) => ({ ...t, phase: p.weeks })));
}

export default function Roadmap({ s, update, go }) {
  const { plan, done, role, profile } = s;
  const [note, setNote] = useState("");
  const { run, loading, error } = useAI();
  const tasks = allTasks(plan);
  const doneCount = tasks.filter((t) => done[t.title]).length;

  const toggle = (title) => update((prev) => ({ done: { ...prev.done, [title]: !prev.done[title] } }));

  const replan = async () => {
    const data = await run("replan", { profile, role, phases: plan.phases, done: tasks.filter((t) => done[t.title]).map((t) => t.title), feedback: note });
    if (data?.phases?.length) {
      update({ plan: { ...plan, phases: data.phases }, replanMsg: data.message });
      setNote("");
    }
  };

  return (
    <div>
      <SectionHeader eyebrow={`Step 5 · Roadmap · ${profile.weeks} weeks at ${profile.hoursPerWeek} h/week`} title={`Your path to ${role.role}`}>
        Tick tasks off as you go. When you check in, Pathwise re-plans what's left around how you're actually doing.
      </SectionHeader>

      {s.replanMsg && (
        <Card className="rise mb-4 border-accent bg-accent-soft/60">
          <p className="mb-1 text-xs font-medium text-accent">Roadmap updated</p>
          <p className="text-sm">{s.replanMsg}</p>
        </Card>
      )}

      <div className="mb-4 flex items-center gap-4">
        <div className="flex-1"><Meter value={doneCount} max={tasks.length || 1} /></div>
        <span className="text-sm text-muted">{doneCount}/{tasks.length} tasks</span>
      </div>

      <ol className="relative space-y-4 border-l-2 border-line pl-6">
        {plan.phases.map((p) => {
          const pd = p.tasks.filter((t) => done[t.title]).length;
          const complete = pd === p.tasks.length;
          return (
            <li key={p.weeks + p.focus} className="relative">
              <span className={`absolute -left-[33px] top-6 h-4 w-4 rounded-full border-2 ${complete ? "border-accent bg-accent" : pd ? "border-accent bg-card" : "border-line bg-card"}`} />
              <Card>
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-medium text-accent">{p.weeks}</span>
                  <span className="text-xs text-muted">{pd}/{p.tasks.length} done</span>
                </div>
                <h3 className="font-display text-xl">{p.focus}</h3>
                <p className="mt-1 text-sm text-muted">{p.goal}</p>
                <ul className="mt-4 space-y-2">
                  {p.tasks.map((t) => (
                    <li key={t.title}>
                      <label className={`flex cursor-pointer gap-3 rounded-xl border p-3 transition-colors ${done[t.title] ? "border-accent-soft bg-accent-soft/40" : "border-line hover:border-accent"}`}>
                        <input type="checkbox" checked={!!done[t.title]} onChange={() => toggle(t.title)} className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--color-accent)]" />
                        <span className="flex-1">
                          <span className={`block text-sm ${done[t.title] ? "text-muted line-through" : ""}`}>{t.title}</span>
                          <span className="mt-1 flex flex-wrap items-center gap-2 text-xs text-muted">
                            <Tag tone={TYPE_TONE[t.type] || "plain"}>{t.type}</Tag>
                            <span>~{t.hours} h</span>
                            {t.resource && <span>· {t.resource}</span>}
                          </span>
                        </span>
                      </label>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs"><b>Milestone:</b> <span className="text-muted">{p.milestone}</span></p>
              </Card>
            </li>
          );
        })}
      </ol>

      <Card className="mt-6">
        <h2 className="font-display text-xl">Weekly check-in</h2>
        <p className="mb-3 text-sm text-muted">How's it going? Ahead, behind, stuck on something? Pathwise will adapt the rest of your plan.</p>
        <textarea className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Finished Python basics faster than expected, but statistics is confusing me." />
        <div className="mt-3"><ErrorBox error={error} onRetry={replan} /></div>
        <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
          {loading ? <Spinner label="Re-planning around your progress…" /> : <Button onClick={replan}>Adapt my roadmap</Button>}
          <Button variant="ghost" onClick={() => go("projects")}>See projects →</Button>
        </div>
      </Card>
    </div>
  );
}
