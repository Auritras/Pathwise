"use client";
import { useState } from "react";
import { Button, Card, ErrorBox, SectionHeader, Thinking, useAI } from "./ui";

const SKILL_SUGGESTIONS = ["Python", "Java", "C++", "JavaScript", "HTML", "CSS", "React", "Node.js", "SQL", "Git", "DSA", "Basic Mathematics", "Statistics", "Excel", "Figma", "Linux", "Machine Learning", "Cloud (AWS)"];
const INTERESTS = ["Artificial Intelligence", "Web Development", "Mobile Apps", "Data & Analytics", "Cybersecurity", "Cloud & DevOps", "Product / UX Design", "Problem Solving", "Game Development", "Blockchain", "Embedded / IoT", "Open Source"];

export const SAMPLE = {
  name: "Aarav",
  education: "B.Tech Computer Science",
  year: "2nd year",
  skills: ["Python", "Basic Mathematics"],
  interests: ["Artificial Intelligence", "Problem Solving"],
  goal: "",
  experience: "Beginner",
  hoursPerWeek: 10,
  weeks: 12,
  notes: "",
};

const BLANK = { name: "", education: "B.Tech Computer Science", year: "2nd year", skills: [], interests: [], goal: "", experience: "Beginner", hoursPerWeek: 8, weeks: 12, notes: "" };

export default function Onboarding({ s, update, go }) {
  const [p, setP] = useState(s.profile || BLANK);
  const [skillDraft, setSkillDraft] = useState("");
  const { run, loading, error } = useAI();
  const set = (k, v) => setP((x) => ({ ...x, [k]: v }));
  const toggle = (k, v) => set(k, p[k].includes(v) ? p[k].filter((x) => x !== v) : [...p[k], v]);
  const addSkill = (v) => {
    const t = v.trim();
    if (t && !p.skills.some((x) => x.toLowerCase() === t.toLowerCase())) set("skills", [...p.skills, t]);
    setSkillDraft("");
  };

  const submit = async (profile = p) => {
    const data = await run("match", { profile });
    if (data?.careers?.length) {
      update({ profile, match: data, role: null, quiz: null, answers: null, analysis: null, plan: null, done: {}, replanMsg: "", interview: null, step: "careers" });
      window.scrollTo({ top: 0 });
    }
  };

  const valid = p.skills.length > 0 || p.interests.length > 0;

  if (loading)
    return (
      <Thinking lines={["Reading your profile…", "Matching your skills and interests against tech roles", "Scoring how well each path fits you today"]} />
    );

  return (
    <div>
      <SectionHeader eyebrow="Your profile" title={s.match ? "Edit your profile" : <>Tell us <span className="marker">where you stand</span>.</>}>
        Your background, skills, interests and how much time you have. Pathwise uses this to match careers, write your skill check and size your roadmap.{s.match ? " Saving changes re-matches your career paths." : ""}
      </SectionHeader>

      <Card i={1} className="mb-5 flex flex-wrap items-center justify-between gap-3 bg-marker-soft">
        <p className="text-sm"><b>In a hurry?</b> Load a sample student (2nd-year B.Tech, likes AI, knows Python).</p>
        <Button variant="soft" onClick={() => setP(SAMPLE)}>Use sample profile</Button>
      </Card>

      <Card i={2} className="grid gap-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Your name">
            <input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} placeholder="Aarav" />
          </Field>
          <Field label="Education">
            <select className="input" value={p.education} onChange={(e) => set("education", e.target.value)}>
              {["B.Tech Computer Science", "B.Tech IT", "B.Tech ECE / EEE", "B.Tech (other branch)", "BCA", "MCA", "B.Sc Computer Science", "B.Sc (other)", "B.Com / BBA", "Diploma", "Other"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label="Year">
            <select className="input" value={p.year} onChange={(e) => set("year", e.target.value)}>
              {["1st year", "2nd year", "3rd year", "Final year", "Graduated", "Working professional"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
        </div>

        <Field label="Skills you already have" hint="Type and press Enter, or tap a suggestion">
          <div className="flex flex-wrap gap-2">
            {p.skills.map((sk) => (
              <button key={sk} onClick={() => toggle("skills", sk)} className="pop rounded-full border-2 border-ink bg-ink px-3 py-1 text-sm font-medium text-paper transition-transform hover:-rotate-2">
                {sk} <span className="opacity-60">×</span>
              </button>
            ))}
            <input
              className="input min-w-40 flex-1"
              value={skillDraft}
              onChange={(e) => setSkillDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === ",") {
                  e.preventDefault();
                  addSkill(skillDraft);
                }
              }}
              onBlur={() => skillDraft && addSkill(skillDraft)}
              placeholder="e.g. Python"
            />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {SKILL_SUGGESTIONS.filter((x) => !p.skills.includes(x)).map((x) => (
              <button key={x} onClick={() => addSkill(x)} className="rounded-full border-[1.5px] border-dashed border-ink/40 px-2.5 py-0.5 text-xs text-muted transition-all hover:-translate-y-0.5 hover:border-solid hover:border-ink hover:bg-card hover:text-ink">
                + {x}
              </button>
            ))}
          </div>
        </Field>

        <Field label="What interests you?">
          <div className="flex flex-wrap gap-2">
            {INTERESTS.map((x) => {
              const on = p.interests.includes(x);
              return (
                <button
                  key={x}
                  onClick={() => toggle("interests", x)}
                  className={`rounded-full border-2 px-3 py-1 text-sm font-medium transition-all duration-200 ${on ? "pop border-ink bg-accent text-white shadow-[2px_2px_0_0_var(--color-ink)]" : "border-ink/25 bg-card hover:-translate-y-0.5 hover:border-ink"}`}
                >
                  {x}
                </button>
              );
            })}
          </div>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Career goal" hint="Leave blank if you're not sure — that's what we're here for">
            <input className="input" value={p.goal} onChange={(e) => set("goal", e.target.value)} placeholder="e.g. Full Stack Developer, or not sure" />
          </Field>
          <Field label="Experience level">
            <select className="input" value={p.experience} onChange={(e) => set("experience", e.target.value)}>
              {["Beginner", "Some projects", "Internship done", "Working professional"].map((o) => (
                <option key={o}>{o}</option>
              ))}
            </select>
          </Field>
          <Field label={`Time you can give: ${p.hoursPerWeek} hours/week`}>
            <input type="range" min="3" max="30" value={p.hoursPerWeek} onChange={(e) => set("hoursPerWeek", +e.target.value)} className="w-full accent-[var(--color-accent)]" />
          </Field>
          <Field label="Target timeline">
            <div className="flex gap-2">
              {[8, 12, 16, 24].map((w) => (
                <button key={w} onClick={() => set("weeks", w)} className={`flex-1 rounded-lg border-2 py-2 text-sm font-semibold transition-all ${p.weeks === w ? "border-ink bg-marker shadow-[2px_2px_0_0_var(--color-ink)]" : "border-ink/25 bg-card hover:border-ink"}`}>
                  {w} wks
                </button>
              ))}
            </div>
          </Field>
        </div>

        <Field label="Anything else? (optional)" hint="Constraints, dream companies, what you've tried so far">
          <textarea className="input min-h-20" value={p.notes} onChange={(e) => set("notes", e.target.value)} placeholder="e.g. I want to work at a product startup; I find maths hard" />
        </Field>

        <ErrorBox error={error} onRetry={() => submit()} />
        <div className="flex items-center justify-between gap-3">
          <p className="text-xs text-muted">{valid ? "Ready when you are." : "Add at least one skill or interest."}</p>
          <Button disabled={!valid} onClick={() => submit()}>
            Find my career paths →
          </Button>
        </div>
      </Card>
    </div>
  );
}

function Field({ label, hint, children }) {
  return (
    <div className="block">
      <span className="mb-1.5 block text-sm font-medium">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </div>
  );
}

/** The three questions from the brief, drawn as a route that plots itself. */
export function HeroRoute() {
  const stops = [
    { x: 70, y: 92, label: "Where do I stand?", sub: "Profile + real skill check" },
    { x: 330, y: 40, label: "Where can I go?", sub: "AI-matched career paths" },
    { x: 600, y: 82, label: "What do I do next?", sub: "Adaptive roadmap" },
  ];
  const d = "M 70 92 C 150 92, 200 40, 330 40 S 500 82, 600 82";
  return (
    <div className="sheet deal-in mb-5 overflow-hidden bg-paper" style={{ "--i": 0 }}>
      <svg viewBox="0 0 680 150" className="block w-full" role="img" aria-label="Your route: where you stand, where you can go, what to do next">
        <defs>
          <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--color-line)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="680" height="150" fill="url(#grid)" />
        <path d={d} fill="none" stroke="var(--color-ink)" strokeWidth="9" strokeLinecap="round" pathLength="1" className="path-draw" style={{ "--d": "0.3s" }} />
        <path d={d} fill="none" stroke="var(--color-marker)" strokeWidth="4" strokeLinecap="round" strokeDasharray="0.02 0.018" pathLength="1" className="path-draw" style={{ "--d": "0.3s" }} />
        {stops.map((s, i) => (
          <g key={s.label} className="pin-pop" style={{ "--d": `${0.5 + i * 0.55}s` }}>
            <circle cx={s.x} cy={s.y} r="13" fill={i === 2 ? "var(--color-accent)" : "var(--color-card)"} stroke="var(--color-ink)" strokeWidth="3" />
            <text x={s.x} y={s.y + 4.5} textAnchor="middle" fontSize="13" fontWeight="800" fill={i === 2 ? "#fff" : "var(--color-ink)"}>{i + 1}</text>
            <text x={s.x} y={s.y + (s.y < 60 ? 38 : -40)} textAnchor="middle" fontSize="15" fontWeight="800" fill="var(--color-ink)" style={{ fontFamily: "var(--font-display)" }}>{s.label}</text>
            <text x={s.x} y={s.y + (s.y < 60 ? 54 : -24)} textAnchor="middle" fontSize="11" fill="var(--color-muted)">{s.sub}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}
