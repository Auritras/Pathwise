"use client";
import { HeroRoute, SAMPLE } from "./Onboarding";
import { allTasks } from "./Roadmap";
import { Button, Card, CountUp, Meter, Ring, SectionHeader, Tag } from "./ui";

export default function Dashboard({ s, update, go }) {
  return s.match ? <Overview s={s} go={go} /> : <Welcome s={s} update={update} go={go} />;
}

/* ---------- First visit ---------- */

const FEATURES = [
  { t: "Career match", d: "3 roles scored on how well they fit you today." },
  { t: "Real skill check", d: "An AI-written quiz that tests what you claim to know." },
  { t: "Gap analysis", d: "You now vs. what the role needs, skill by skill." },
  { t: "Adaptive roadmap", d: "Week-by-week tasks that re-plan as you progress." },
  { t: "Portfolio projects", d: "Three builds that close your gaps and get harder." },
  { t: "Interview coach", d: "Practise answers and get scored feedback." },
];

function Welcome({ s, update, go }) {
  return (
    <div>
      <SectionHeader eyebrow="Dashboard" title={<>From career confusion to a <span className="marker">clear next step</span>.</>}>
        Pathwise is your AI career companion. It finds where you stand, where you can go, and exactly what to do next — then adapts as you grow.
      </SectionHeader>

      <HeroRoute />

      <Card i={1} className="mb-5 flex flex-wrap items-center justify-between gap-4 bg-ink text-paper">
        <div>
          <p className="text-xs font-bold text-marker">START HERE</p>
          <p className="font-display text-2xl font-bold">Tell Pathwise about yourself — it takes 2 minutes.</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button variant="soft" onClick={() => go("profile")}>{s.profile ? "Continue my profile →" : "Set up my profile →"}</Button>
          <Button variant="ghost" onClick={() => update({ profile: SAMPLE, step: "profile" })}>Try a sample student</Button>
        </div>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f, i) => (
          <Card key={f.t} i={i + 2} className="transition-transform duration-200 hover:-translate-y-1">
            <span className="mb-3 flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-marker font-display text-sm font-extrabold">{i + 1}</span>
            <h3 className="font-display text-xl font-bold">{f.t}</h3>
            <p className="mt-1 text-sm text-muted">{f.d}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ---------- Returning student ---------- */

function Overview({ s, go }) {
  const { plan, done, analysis, role, profile, quiz, answers } = s;
  const tasks = allTasks(plan);
  const finished = tasks.filter((t) => done[t.title]);
  const hoursDone = finished.reduce((n, t) => n + (+t.hours || 0), 0);
  const hoursTotal = tasks.reduce((n, t) => n + (+t.hours || 0), 0);
  const pct = tasks.length ? finished.length / tasks.length : 0;
  // Readiness grows toward 100 as the roadmap (built around the gaps) is completed.
  const projected = analysis ? Math.round(analysis.readiness + (100 - analysis.readiness) * pct * 0.85) : 0;
  const nextUp = tasks.filter((t) => !done[t.title]).slice(0, 3);
  const milestones = plan ? plan.phases.filter((p) => p.tasks.every((t) => done[t.title])) : [];
  const weeksAtPace = profile.hoursPerWeek ? Math.ceil((hoursTotal - hoursDone) / profile.hoursPerWeek) : null;
  const score = quiz && answers ? quiz.filter((q, i) => answers[i] === q.answer).length : null;

  const journey = [
    { label: "Profile", done: true, detail: profile.year, to: "profile" },
    { label: "Career path", done: !!role, detail: role ? role.role : "Pick one of 3 matches", to: "careers" },
    { label: "Skill check", done: score !== null, detail: score !== null ? `${score}/${quiz.length} correct` : role ? "Not taken yet" : "After choosing a path", to: role ? "skills" : null },
    { label: "Gap analysis", done: !!analysis, detail: analysis ? `${analysis.readiness}% ready` : "After the skill check", to: analysis ? "gaps" : null },
    { label: "Roadmap", done: !!plan, detail: plan ? `${finished.length}/${tasks.length} tasks done` : "After the gap analysis", to: plan ? "roadmap" : null },
  ];

  const next = !role
    ? { title: "Choose your career path", sub: "Three roles matched to your profile are waiting.", cta: "See career paths", to: "careers" }
    : !analysis
      ? { title: "Take your skill check", sub: `8 quick questions to measure where you stand for ${role.role}.`, cta: "Start skill check", to: "skills" }
      : !plan
        ? { title: "Build your roadmap", sub: "Turn your gaps into a week-by-week plan.", cta: "Open gap analysis", to: "gaps" }
        : nextUp.length
          ? { title: nextUp[0].title, sub: `${nextUp[0].phase} · about ${nextUp[0].hours} hours`, cta: "Open roadmap", to: "roadmap" }
          : { title: "Roadmap complete — time to apply!", sub: "Sharpen your answers before interviews.", cta: "Interview prep", to: "interview" };

  return (
    <div>
      <SectionHeader eyebrow="Dashboard" title={`Welcome back, ${profile.name || "there"}`}>
        {role ? <>You're on the route to <b>{role.role}</b>.</> : "Your career matches are ready."}
      </SectionHeader>

      <Card i={0} className="mb-5 flex flex-wrap items-center justify-between gap-4 bg-ink text-paper">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-marker">YOUR NEXT STEP</p>
          <p className="font-display text-2xl font-bold leading-tight">{next.title}</p>
          <p className="mt-1 text-sm text-paper/70">{next.sub}</p>
        </div>
        <Button variant="soft" onClick={() => go(next.to)}>{next.cta} →</Button>
      </Card>

      <Card i={1} className="mb-5">
        <h2 className="mb-4 font-display text-2xl font-bold">Your journey</h2>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
          {journey.map((j, i) => (
            <li key={j.label}>
              <button
                disabled={!j.to}
                onClick={() => j.to && go(j.to)}
                className={`deal-in h-full w-full rounded-xl border-2 p-3 text-left transition-all duration-200 ${
                  j.done ? "border-ink bg-marker-soft hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--color-ink)]" : j.to ? "border-ink bg-card hover:-translate-y-0.5 hover:shadow-[3px_3px_0_0_var(--color-ink)]" : "border-dashed border-ink/25 text-muted"
                }`}
                style={{ "--i": i + 2 }}
              >
                <span className={`mb-2 flex h-6 w-6 items-center justify-center rounded-full border-2 border-ink text-[11px] font-extrabold ${j.done ? "bg-accent text-white" : "bg-card"}`}>
                  {j.done ? "✓" : i + 1}
                </span>
                <span className="block text-sm font-bold">{j.label}</span>
                <span className="block text-xs text-muted">{j.detail}</span>
              </button>
            </li>
          ))}
        </ol>
      </Card>

      {plan && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Stat i={3} label="Readiness" value={<CountUp value={projected} />} sub={`started at ${analysis.readiness}`} />
            <Stat i={4} label="Tasks done" value={<><CountUp value={finished.length} />/{tasks.length}</>} sub={`${Math.round(pct * 100)}% of roadmap`} />
            <Stat i={5} label="Hours invested" value={<CountUp value={hoursDone} suffix="h" />} sub={`of ~${hoursTotal}h planned`} />
            <Stat i={6} label="Milestones" value={<><CountUp value={milestones.length} />/{plan.phases.length}</>} sub={weeksAtPace != null ? `~${weeksAtPace} weeks left at your pace` : ""} />
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-[1fr_auto]">
            <Card i={7}>
              <h2 className="mb-4 font-display text-2xl font-bold">Phase by phase</h2>
              <div className="space-y-4">
                {plan.phases.map((p, pi) => {
                  const d = p.tasks.filter((t) => done[t.title]).length;
                  return (
                    <div key={p.weeks + p.focus}>
                      <div className="mb-1 flex justify-between gap-3 text-sm">
                        <span><span className="text-muted">{p.weeks} · </span>{p.focus}</span>
                        <span className="shrink-0 font-semibold">{d}/{p.tasks.length}</span>
                      </div>
                      <Meter value={d} max={p.tasks.length} i={pi} />
                    </div>
                  );
                })}
              </div>
            </Card>
            <Card i={8} className="flex flex-col items-center justify-center gap-2 md:w-60">
              <Ring value={projected} size={140} label={`${role.role.split(" ")[0]} ready`} />
              <p className="text-center text-xs text-muted">Grows as you complete gap-focused tasks. Retake the skill check to re-measure.</p>
            </Card>
          </div>

          <Card i={9} className="mt-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold">Up next</h2>
              <Button variant="ghost" onClick={() => go("roadmap")}>Open roadmap</Button>
            </div>
            {nextUp.length ? (
              <ul className="space-y-2">
                {nextUp.map((t) => (
                  <li key={t.title} className="flex flex-wrap items-center gap-2 rounded-xl border-2 border-ink/15 bg-paper p-3 text-sm font-medium">
                    <Tag>{t.phase}</Tag> {t.title} <span className="text-xs text-muted">~{t.hours}h</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm">Roadmap complete. Time to apply — head to interview prep.</p>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

function Stat({ label, value, sub, i }) {
  return (
    <Card i={i}>
      <p className="text-xs font-bold text-muted">{label.toUpperCase()}</p>
      <p className="mt-1 font-display text-4xl font-extrabold">{value}</p>
      <p className="text-xs text-muted">{sub}</p>
    </Card>
  );
}
