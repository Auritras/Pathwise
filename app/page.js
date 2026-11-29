"use client";
import { useEffect, useState } from "react";
import Onboarding from "@/components/Onboarding";
import Careers from "@/components/Careers";
import SkillCheck from "@/components/SkillCheck";
import GapAnalysis from "@/components/GapAnalysis";
import Roadmap from "@/components/Roadmap";
import Projects from "@/components/Projects";
import Dashboard from "@/components/Dashboard";
import Interview from "@/components/Interview";
import Coach from "@/components/Coach";

const KEY = "pathwise:v1";

// unlocked: can be opened. finished: the student has completed it (only then does it get a tick).
const STEPS = [
  { id: "dashboard", label: "Dashboard", unlocked: () => true, finished: () => false, home: true },
  { id: "careers", label: "Career paths", unlocked: (s) => !!s.match, finished: (s) => !!s.role },
  { id: "skills", label: "Skill check", unlocked: (s) => !!s.role, finished: (s) => !!s.answers },
  { id: "gaps", label: "Gap analysis", unlocked: (s) => !!s.analysis, finished: (s) => !!s.plan },
  { id: "roadmap", label: "Roadmap", unlocked: (s) => !!s.plan, finished: (s) => roadmapDone(s) },
  { id: "projects", label: "Projects", unlocked: (s) => !!s.plan, finished: (s) => roadmapDone(s) },
  { id: "interview", label: "Interview prep", unlocked: (s) => !!s.role, finished: (s) => !!s.interview },
];

function roadmapDone(s) {
  const tasks = (s.plan?.phases || []).flatMap((p) => p.tasks);
  return tasks.length > 0 && tasks.every((t) => s.done?.[t.title]);
}

const EMPTY = { step: "dashboard", profile: null, match: null, role: null, quiz: null, answers: null, analysis: null, plan: null, done: {}, replanMsg: "", interview: null, chat: [] };

export default function Home() {
  const [s, setS] = useState(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) setS({ ...EMPTY, ...saved, step: "dashboard" }); // always land on the home dashboard
    } catch {}
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch {}
  }, [s, ready]);

  const update = (patch) => setS((prev) => ({ ...prev, ...(typeof patch === "function" ? patch(prev) : patch) }));
  const go = (step) => {
    update({ step });
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const reset = () => {
    if (confirm("Start over? This clears your profile and roadmap on this device.")) setS(EMPTY);
  };

  const props = { s, update, go };
  const views = {
    profile: <Onboarding {...props} />,
    careers: <Careers {...props} />,
    skills: <SkillCheck {...props} />,
    gaps: <GapAnalysis {...props} />,
    roadmap: <Roadmap {...props} />,
    projects: <Projects {...props} />,
    dashboard: <Dashboard {...props} />,
    interview: <Interview {...props} />,
  };

  const activeIdx = STEPS.findIndex((st) => st.id === s.step);
  const furthest = Math.max(activeIdx, ...STEPS.map((st, i) => (st.unlocked(s) && i < STEPS.length - 1 ? i : 0)));

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b-2 border-ink bg-ink text-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button onClick={() => go("dashboard")} className="group flex items-center gap-2.5">
            <Logo />
            <span className="font-display text-2xl font-extrabold tracking-tight">Pathwise</span>
          </button>
          <div className="flex items-center gap-3 text-sm">
            {s.role && (
              <span key={s.role.role} className="stamp hidden rounded-full border-2 border-marker px-3 py-0.5 text-xs font-semibold text-marker sm:inline">
                Aiming for {s.role.role}
              </span>
            )}
            {s.match && (
              <button onClick={reset} className="hidden text-paper/60 underline-offset-2 hover:text-paper hover:underline sm:inline">
                Start over
              </button>
            )}
            <ProfileButton s={s} go={go} />
          </div>
        </div>
      </header>
      <nav className="sticky top-[58px] z-10 flex gap-2 overflow-x-auto border-b-2 border-ink bg-paper px-4 py-2 lg:hidden">
        {STEPS.map((st, i) => (
          <StepPill key={st.id} st={st} i={i} s={s} go={go} />
        ))}
      </nav>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8 sm:px-6">
        <aside className="hidden w-56 shrink-0 lg:block">
          <nav className="sheet sticky top-24 p-3">
            <p className="px-2 pb-2 text-[11px] font-bold tracking-wide text-muted">YOUR ROUTE</p>
            <div className="relative">
              {/* the route line fills as steps unlock */}
              <span className="absolute top-4 bottom-4 left-[21px] w-[3px] rounded bg-line" />
              <span
                className="absolute top-4 left-[21px] w-[3px] rounded bg-accent transition-[height] duration-700 ease-out"
                style={{ height: `${furthest * 38}px` }}
              />
              <div className="relative flex flex-col gap-0.5">
                {STEPS.map((st, i) => (
                  <StepPill key={st.id} st={st} i={i} s={s} go={go} vertical />
                ))}
              </div>
            </div>
            <p className="mt-3 border-t-2 border-dashed border-line px-2 pt-3 text-[11px] leading-relaxed text-muted">
              Your data stays in this browser. AI by Google Gemini.
            </p>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 pb-28">{ready ? <div key={s.step} className="page-in">{views[s.step]}</div> : null}</main>
      </div>

      {s.match && <Coach {...props} />}
    </div>
  );
}

function StepPill({ st, i, s, go, vertical }) {
  const open = st.unlocked(s);
  const active = s.step === st.id;
  const finished = open && st.finished(s);
  return (
    <button
      disabled={!open}
      onClick={() => go(st.id)}
      aria-current={active ? "step" : undefined}
      className={`flex shrink-0 items-center gap-2.5 rounded-full px-2.5 py-1.5 text-left text-sm font-medium transition-all duration-200 ${
        active ? "bg-ink text-paper" : open ? "text-ink hover:translate-x-0.5 hover:bg-accent-soft" : "cursor-not-allowed text-muted/50"
      } ${vertical ? "w-full" : "border-2 border-ink bg-card"}`}
    >
      <span
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 text-[11px] font-bold transition-colors duration-300 ${
          active ? "border-marker bg-marker text-ink" : finished ? "border-ink bg-accent text-white" : open ? "border-accent bg-card text-accent" : "border-line bg-card text-muted"
        }`}
      >
        {st.home ? "⌂" : finished && !active ? "✓" : i}
      </span>
      {st.label}
    </button>
  );
}

/** The student's profile lives apart from the route: an avatar in the header. */
function ProfileButton({ s, go }) {
  const name = s.profile?.name?.trim();
  const initials = name ? name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase() : null;
  const active = s.step === "profile";
  return (
    <button
      onClick={() => go("profile")}
      aria-label={name ? `Your profile: ${name}` : "Set up your profile"}
      title="Your profile"
      className={`flex items-center gap-2 rounded-full border-2 py-0.5 pr-3 pl-0.5 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 ${
        active ? "border-marker bg-marker text-ink" : "border-paper/30 text-paper hover:border-marker"
      }`}
    >
      <span className={`flex h-8 w-8 items-center justify-center rounded-full border-2 font-display text-sm font-extrabold ${active ? "border-ink bg-ink text-marker" : "border-paper bg-accent text-white"}`}>
        {initials || (
          <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden>
            <circle cx="10" cy="7" r="3.5" />
            <path d="M3 17.5c0-3.6 3.1-5.5 7-5.5s7 1.9 7 5.5z" />
          </svg>
        )}
      </span>
      <span className="hidden sm:inline">{name ? "Profile" : "Set up profile"}</span>
    </button>
  );
}

function Logo() {
  return (
    <svg width="30" height="30" viewBox="0 0 26 26" aria-hidden className="transition-transform duration-300 group-hover:-rotate-6">
      <rect x="1" y="1" width="24" height="24" rx="7" fill="var(--color-accent)" stroke="var(--color-paper)" strokeWidth="1.5" />
      <path d="M6 19 C 10 19, 10 8, 14 8 S 18 13, 20 7" pathLength="1" className="path-draw" stroke="#fff" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="7" r="2.6" fill="var(--color-marker)" className="pin-pop" style={{ "--d": "1.2s" }} />
    </svg>
  );
}
