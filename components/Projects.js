"use client";
import { Button, Card, SectionHeader, Tag } from "./ui";

export default function Projects({ s, go }) {
  const projects = s.plan?.projects || [];
  return (
    <div>
      <SectionHeader eyebrow="Step 5 · Build your portfolio" title="Projects picked for your level">
        Each one targets your gaps and gets harder, so your GitHub tells a story of growth.
      </SectionHeader>
      <div className="grid gap-4 md:grid-cols-3">
        {projects.map((p, i) => (
          <Card key={p.title} i={i} className="flex flex-col gap-3 transition-transform duration-200 hover:-translate-y-1 hover:rotate-[-0.4deg]">
            <div className="flex items-center justify-between">
              <span className="font-display text-5xl font-extrabold text-accent/30">0{i + 1}</span>
              <Tag tone={p.level === "Beginner" ? "good" : p.level === "Intermediate" ? "warn" : "bad"}>{p.level}</Tag>
            </div>
            <h3 className="font-display text-2xl font-bold leading-tight">{p.title}</h3>
            <p className="text-sm">{p.pitch}</p>
            <div className="flex flex-wrap gap-1.5">{p.skills.map((k) => <Tag key={k}>{k}</Tag>)}</div>
            <ol className="list-decimal space-y-1 pl-4 text-sm text-muted">{p.steps.map((st) => <li key={st}>{st}</li>)}</ol>
            <p className="mt-auto rounded-xl border-2 border-ink bg-marker-soft p-3 text-xs"><b>Stand out:</b> {p.standout}</p>
          </Card>
        ))}
      </div>
      <div className="mt-6 flex justify-end gap-3">
        <Button variant="ghost" onClick={() => go("dashboard")}>Back to dashboard</Button>
        <Button onClick={() => go("interview")}>Prepare for interviews →</Button>
      </div>
    </div>
  );
}
