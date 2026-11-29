"use client";
import { allTasks } from "./Roadmap";
import { Button, Card, Meter, Ring, SectionHeader, Tag } from "./ui";

export default function Dashboard({ s, go }) {
  const { plan, done, analysis, role, profile } = s;
  const tasks = allTasks(plan);
  const finished = tasks.filter((t) => done[t.title]);
  const hoursDone = finished.reduce((n, t) => n + (+t.hours || 0), 0);
  const hoursTotal = tasks.reduce((n, t) => n + (+t.hours || 0), 0);
  const pct = tasks.length ? finished.length / tasks.length : 0;
  // Readiness grows toward 100 as the roadmap (built around the gaps) is completed.
  const projected = Math.round(analysis.readiness + (100 - analysis.readiness) * pct * 0.85);
  const nextUp = tasks.filter((t) => !done[t.title]).slice(0, 3);
  const milestones = plan.phases.filter((p) => p.tasks.every((t) => done[t.title]));
  const weeksAtPace = profile.hoursPerWeek ? Math.ceil((hoursTotal - hoursDone) / profile.hoursPerWeek) : null;

  return (
    <div>
      <SectionHeader eyebrow="Step 7 · Track" title={`Hi ${profile.name || "there"}, here's your progress`} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Readiness" value={`${projected}`} sub={`started at ${analysis.readiness}`} />
        <Stat label="Tasks done" value={`${finished.length}/${tasks.length}`} sub={`${Math.round(pct * 100)}% of roadmap`} />
        <Stat label="Hours invested" value={`${hoursDone}h`} sub={`of ~${hoursTotal}h planned`} />
        <Stat label="Milestones" value={`${milestones.length}/${plan.phases.length}`} sub={weeksAtPace != null ? `~${weeksAtPace} weeks left at your pace` : ""} />
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
        <Card>
          <h2 className="mb-4 font-display text-xl">Phase by phase</h2>
          <div className="space-y-4">
            {plan.phases.map((p) => {
              const d = p.tasks.filter((t) => done[t.title]).length;
              return (
                <div key={p.weeks + p.focus}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span><span className="text-muted">{p.weeks} · </span>{p.focus}</span>
                    <span className="text-muted">{d}/{p.tasks.length}</span>
                  </div>
                  <Meter value={d} max={p.tasks.length} tone={d === p.tasks.length ? "accent" : "marker"} />
                </div>
              );
            })}
          </div>
        </Card>
        <Card className="flex flex-col items-center justify-center gap-2 md:w-60">
          <Ring value={projected} size={140} label={`${role.role} ready`} />
          <p className="text-center text-xs text-muted">Grows as you complete gap-focused tasks. Retake the skill check to re-measure.</p>
        </Card>
      </div>

      <Card className="mt-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl">Up next</h2>
          <Button variant="ghost" onClick={() => go("roadmap")}>Open roadmap</Button>
        </div>
        {nextUp.length ? (
          <ul className="space-y-2">
            {nextUp.map((t) => (
              <li key={t.title} className="flex flex-wrap items-center gap-2 rounded-xl border border-line p-3 text-sm">
                <Tag>{t.phase}</Tag> {t.title} <span className="text-xs text-muted">~{t.hours}h</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm">🎉 Roadmap complete. Time to apply — head to interview prep.</p>
        )}
      </Card>
    </div>
  );
}

function Stat({ label, value, sub }) {
  return (
    <Card>
      <p className="text-xs text-muted">{label}</p>
      <p className="font-display text-3xl">{value}</p>
      <p className="text-xs text-muted">{sub}</p>
    </Card>
  );
}
