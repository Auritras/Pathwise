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
      <SectionHeader eyebrow={`Step 3 · Gap analysis · ${role.role}`} title={a.headline} />

      <div className="grid gap-5 md:grid-cols-[auto_1fr]">
        <Card i={0} className="flex flex-col items-center justify-center gap-2 text-center md:w-60">
          <Ring value={a.readiness} size={140} label="role readiness" />
          <p className="text-xs text-muted">Based on your quiz + profile</p>
        </Card>
        <Card i={1}>
          <p className="mb-2 inline-block rounded-md bg-marker px-2 py-0.5 text-[11px] font-extrabold">PATHWISE INSIGHT</p>
          <p className="mb-5 text-[15px] font-medium leading-relaxed">{a.insight}</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <p className="mb-2 text-xs font-bold text-olive">STRENGTHS</p>
              <ul className="space-y-1.5 text-sm">
                {a.strengths.map((x, i) => (
                  <li key={x} className="deal-in flex gap-2" style={{ "--i": i + 3 }}><span className="font-bold text-olive">✓</span>{x}</li>
                ))}
              </ul>
            </div>
            <div>
              <p className="mb-2 text-xs font-bold text-danger">BIGGEST GAPS</p>
              <ol className="space-y-1.5 text-sm">
                {a.gaps.map((x, i) => (
                  <li key={x} className="deal-in flex gap-2" style={{ "--i": i + 5 }}><span className="font-bold text-danger">{i + 1}.</span>{x}</li>
                ))}
              </ol>
            </div>
          </div>
        </Card>
      </div>

      <Card i={2} className="mt-5">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-2xl font-bold">You now vs. what the role needs</h2>
          <div className="flex items-center gap-4 text-xs font-medium text-muted">
            <span className="flex items-center gap-1.5"><i className="h-3 w-3 rounded-full border-2 border-ink bg-accent" /> You now</span>
            <span className="flex items-center gap-1.5"><i className="h-3.5 w-[3px] bg-ink" /> Entry-level need</span>
          </div>
        </div>
        <div className="grid gap-5">
          {sorted.map((sk, i) => (
            <div key={sk.name}>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold">{sk.name}</span>
                <Tag tone={sk.status === "strong" ? "good" : sk.status === "developing" ? "warn" : "bad"}>{sk.status}</Tag>
              </div>
              <div className="relative h-3.5 rounded-full border-2 border-ink bg-paper">
                <div
                  className={`bar-grow h-full rounded-full ${sk.current > 0 ? "bg-accent" : "bg-danger"}`}
                  style={{ width: `${Math.max(4, (sk.current / 5) * 100)}%`, "--i": i }}
                />
                <div className="pin-drop absolute -top-1.5 -bottom-1.5 w-[4px] rounded bg-ink" style={{ left: `calc(${(sk.required / 5) * 100}% - 2px)`, "--i": i }} />
              </div>
              <p className="mt-1.5 text-xs text-muted"><b className="text-ink">{sk.current}/5 → need {sk.required}/5</b> · {sk.evidence}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card i={3} className="mt-5 flex flex-wrap items-center justify-between gap-4 bg-ink text-paper">
        <div className="max-w-xl">
          <p className="text-xs font-bold text-marker">YOUR NEXT STEP THIS WEEK</p>
          <p className="mt-1 font-display text-xl font-semibold">{a.nextStep}</p>
        </div>
        <Button variant="soft" onClick={buildPlan}>{s.plan ? "View my roadmap →" : "Build my roadmap →"}</Button>
      </Card>
      <div className="mt-3"><ErrorBox error={error} onRetry={buildPlan} /></div>
    </div>
  );
}
