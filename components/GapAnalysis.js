"use client";
import { Button, Card, ErrorBox, Ring, SectionHeader, Tag, Thinking, useAI } from "./ui";

export default function GapAnalysis({ s, update }) {
  const { analysis: a, role, profile } = s;
  const { run, loading, error } = useAI();

  const buildPlan = async () => {
    if (s.plan) {
      update({ step: "roadmap" });
      return;
    }
    const data = await run("plan", { profile, role, analysis: a });
    if (data?.phases?.length) {
      update({ plan: data, done: {}, replanMsg: "", step: "roadmap" });
      window.scrollTo({ top: 0 });
    }
  };

  if (loading)
    return (
      <Thinking lines={[`Designing your ${profile.weeks}-week roadmap…`, `Fitting tasks into ${profile.hoursPerWeek} hours a week`, "Skipping what you already know, focusing on your gaps", "Picking portfolio projects for your level"]} />
    );

  const sorted = [...a.skills].sort((x, y) => (y.required - y.current) - (x.required - x.current));

  return (
    <div>
      <SectionHeader eyebrow={`Step 4 · Gap analysis · ${role.role}`} title={a.headline} />

      <div className="grid gap-4 md:grid-cols-[auto_1fr]">
        <Card className="flex flex-col items-center justify-center gap-2 text-center md:w-56">
          <Ring value={a.readiness} label="role readiness" />
          <p className="text-xs text-muted">Based on your quiz + profile</p>
        </Card>
        <Card>
          <p className="mb-1 text-xs font-medium text-accent">Pathwise insight</p>
          <p className="mb-4">{a.insight}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-medium text-muted">Strengths</p>
              <ul className="space-y-1.5 text-sm">{a.strengths.map((x) => <li key={x}>✓ {x}</li>)}</ul>
            </div>
            <div>
              <p className="mb-2 text-xs font-medium text-muted">Biggest gaps</p>
              <ol className="space-y-1.5 text-sm">{a.gaps.map((x, i) => <li key={x}><span className="font-semibold text-danger">{i + 1}.</span> {x}</li>)}</ol>
            </div>
          </div>
        </Card>
      </div>

      <Card className="mt-4">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-xl">You now vs. what the role needs</h2>
          <div className="flex items-center gap-4 text-xs text-muted">
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-accent" /> You now</span>
            <span className="flex items-center gap-1.5"><i className="h-2.5 w-0.5 bg-ink" /> Entry-level need</span>
          </div>
        </div>
        <div className="grid gap-4">
          {sorted.map((sk) => (
            <div key={sk.name}>
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-sm font-medium">{sk.name}</span>
                <Tag tone={sk.status === "strong" ? "good" : sk.status === "developing" ? "warn" : "bad"}>{sk.status}</Tag>
              </div>
              <div className="relative h-2.5 rounded-full bg-line">
                <div
                  className={`h-full rounded-full ${sk.current >= sk.required ? "bg-accent" : sk.current > 0 ? "bg-marker" : "bg-danger/60"}`}
                  style={{ width: `${Math.max(3, (sk.current / 5) * 100)}%` }}
                />
                <div className="absolute -top-1 h-4.5 w-0.5 bg-ink" style={{ left: `${(sk.required / 5) * 100}%` }} />
              </div>
              <p className="mt-1 text-xs text-muted">{sk.current}/5 → need {sk.required}/5 · {sk.evidence}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="mt-4 flex flex-wrap items-center justify-between gap-4 bg-ink text-paper">
        <div>
          <p className="text-xs text-paper/60">Your next step this week</p>
          <p className="font-display text-lg">{a.nextStep}</p>
        </div>
        <Button variant="soft" onClick={buildPlan}>{s.plan ? "View my roadmap →" : "Build my roadmap →"}</Button>
      </Card>
      <div className="mt-3"><ErrorBox error={error} onRetry={buildPlan} /></div>
    </div>
  );
}
