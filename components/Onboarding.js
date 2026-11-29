"use client";
import { useState } from "react";
import { Button, Card, ErrorBox, SectionHeader, Thinking, useAI } from "./ui";

const SKILL_SUGGESTIONS = ["Python", "Java", "C++", "JavaScript", "HTML", "CSS", "React", "Node.js", "SQL", "Git", "DSA", "Basic Mathematics", "Statistics", "Excel", "Figma", "Linux", "Machine Learning", "Cloud (AWS)"];
const INTERESTS = ["Artificial Intelligence", "Web Development", "Mobile Apps", "Data & Analytics", "Cybersecurity", "Cloud & DevOps", "Product / UX Design", "Problem Solving", "Game Development", "Blockchain", "Embedded / IoT", "Open Source"];

const SAMPLE = {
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
      <SectionHeader eyebrow="Step 1 · Where you stand" title={<>From career confusion to a <span className="marker">clear next step</span>.</>}>
        Tell Pathwise about yourself. It will suggest roles that fit you, test what you really know, find your gaps, and build a roadmap that adapts as you progress.
      </SectionHeader>

      <Card className="mb-4 flex flex-wrap items-center justify-between gap-3 bg-accent-soft/50">
        <p className="text-sm">In a hurry? Load a sample student (2nd-year B.Tech, likes AI, knows Python).</p>
        <Button variant="soft" onClick={() => setP(SAMPLE)}>Use sample profile</Button>
      </Card>

      <Card className="grid gap-6">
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
              <button key={sk} onClick={() => toggle("skills", sk)} className="rounded-full bg-ink px-3 py-1 text-sm text-paper">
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
              <button key={x} onClick={() => addSkill(x)} className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted hover:border-accent hover:text-accent">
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
                  className={`rounded-full border px-3 py-1 text-sm transition-colors ${on ? "border-accent bg-accent text-white" : "border-line hover:border-accent"}`}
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
                <button key={w} onClick={() => set("weeks", w)} className={`flex-1 rounded-lg border py-2 text-sm ${p.weeks === w ? "border-accent bg-accent-soft text-accent" : "border-line"}`}>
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
