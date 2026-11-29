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

const STEPS = [
  { id: "profile", label: "Your profile", unlocked: () => true },
  { id: "careers", label: "Career paths", unlocked: (s) => !!s.match },
  { id: "skills", label: "Skill check", unlocked: (s) => !!s.role },
  { id: "gaps", label: "Gap analysis", unlocked: (s) => !!s.analysis },
  { id: "roadmap", label: "Roadmap", unlocked: (s) => !!s.plan },
  { id: "projects", label: "Projects", unlocked: (s) => !!s.plan },
  { id: "dashboard", label: "Progress", unlocked: (s) => !!s.plan },
  { id: "interview", label: "Interview prep", unlocked: (s) => !!s.role },
];

const EMPTY = { step: "profile", profile: null, match: null, role: null, quiz: null, answers: null, analysis: null, plan: null, done: {}, replanMsg: "", interview: null, chat: [] };

export default function Home() {
  const [s, setS] = useState(EMPTY);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) setS({ ...EMPTY, ...saved });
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

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-20 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
          <button onClick={() => go("profile")} className="flex items-center gap-2">
            <Logo />
            <span className="font-display text-xl">Pathwise</span>
          </button>
          <div className="flex items-center gap-3 text-sm">
            {s.role && <span className="hidden text-muted sm:inline">Aiming for <b className="text-ink">{s.role.role}</b></span>}
            {s.profile && (
              <button onClick={reset} className="text-muted underline-offset-2 hover:text-ink hover:underline">
                Start over
              </button>
            )}
          </div>
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 pb-2 sm:px-6 lg:hidden">
          {STEPS.map((st, i) => (
            <StepPill key={st.id} st={st} i={i} s={s} go={go} />
          ))}
        </nav>
      </header>

      <div className="mx-auto flex max-w-6xl gap-8 px-4 py-8 sm:px-6">
        <aside className="hidden w-52 shrink-0 lg:block">
          <nav className="sticky top-24 flex flex-col gap-1">
            {STEPS.map((st, i) => (
              <StepPill key={st.id} st={st} i={i} s={s} go={go} vertical />
            ))}
            <p className="mt-6 px-3 text-xs leading-relaxed text-muted">
              Your data stays in this browser. AI by Google Gemini.
            </p>
          </nav>
        </aside>
        <main className="min-w-0 flex-1 pb-24">{ready ? <div key={s.step} className="rise">{views[s.step]}</div> : null}</main>
      </div>

      {s.profile && <Coach {...props} />}
    </div>
  );
}

function StepPill({ st, i, s, go, vertical }) {
  const open = st.unlocked(s);
  const active = s.step === st.id;
  return (
    <button
      disabled={!open}
      onClick={() => go(st.id)}
      className={`flex shrink-0 items-center gap-2.5 rounded-full px-3 py-1.5 text-left text-sm transition-colors ${
        active ? "bg-ink text-paper" : open ? "text-ink hover:bg-card" : "cursor-not-allowed text-muted/50"
      } ${vertical ? "w-full" : ""}`}
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-semibold ${
          active ? "bg-paper text-ink" : open ? "bg-accent-soft text-accent" : "bg-line text-muted"
        }`}
      >
        {i + 1}
      </span>
      {st.label}
    </button>
  );
}

function Logo() {
  return (
    <svg width="26" height="26" viewBox="0 0 26 26" aria-hidden>
      <rect width="26" height="26" rx="8" fill="var(--color-accent)" />
      <path d="M6 19 C 10 19, 10 8, 14 8 S 18 13, 20 7" stroke="#fff" strokeWidth="2.2" fill="none" strokeLinecap="round" />
      <circle cx="20" cy="7" r="2.2" fill="var(--color-marker)" />
    </svg>
  );
}
