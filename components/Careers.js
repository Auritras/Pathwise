"use client";
import { Button, Card, CountUp, Meter, SectionHeader, Tag } from "./ui";

export default function Careers({ s, update, go }) {
  const { match } = s;
  if (!match) return null;

  const choose = (career) => {
    const same = s.role?.role === career.role;
    update(
      same
        ? { step: "skills" }
        : { role: career, quiz: null, answers: null, analysis: null, plan: null, done: {}, replanMsg: "", interview: null, step: "skills" }
    );
    window.scrollTo({ top: 0 });
  };

  return (
    <div>
      <SectionHeader eyebrow="Step 1 · Discover" title="Career paths that fit you">
        {match.summary}
      </SectionHeader>

      <div className="grid gap-4 md:grid-cols-3">
        {match.careers.map((c, i) => (
          <Card key={c.role} i={i} className={`flex flex-col gap-4 transition-transform duration-200 hover:-translate-y-1 ${s.role?.role === c.role ? "outline-4 outline-offset-4 outline-marker" : ""}`}>
            <div>
              <div className="mb-2 flex items-center justify-between">
                {i === 0 ? <span className="stamp rounded-md border-2 border-ink bg-marker px-2 py-0.5 text-[11px] font-extrabold" style={{ animationDelay: "0.6s" }}>BEST MATCH</span> : <span />}
                <span className="font-display text-3xl font-extrabold"><CountUp value={c.fit} /><span className="text-sm font-medium text-muted">% fit</span></span>
              </div>
              <h2 className="font-display text-2xl font-bold leading-tight">{c.role}</h2>
              <div className="mt-2">
                <Meter value={c.fit} i={i} />
              </div>
            </div>
            <p className="text-sm">{c.why}</p>
            <div>
              <p className="mb-1.5 text-xs font-medium text-muted">Skills this role needs</p>
              <div className="flex flex-wrap gap-1.5">
                {c.keySkills.map((k) => {
                  const have = (c.alreadyHave || []).some((h) => h.toLowerCase().includes(k.toLowerCase()) || k.toLowerCase().includes(h.toLowerCase()));
                  return (
                    <Tag key={k} tone={have ? "good" : "plain"}>
                      {have ? "✓ " : ""}
                      {k}
                    </Tag>
                  );
                })}
              </div>
            </div>
            <div className="space-y-1.5 text-xs text-muted">
              <p><b className="text-ink">Day to day:</b> {c.dayInLife}</p>
              <p><b className="text-ink">Outlook:</b> {c.outlook}</p>
            </div>
            <Button className="mt-auto" variant={i === 0 ? "primary" : "ghost"} onClick={() => choose(c)}>
              Choose {c.role} →
            </Button>
          </Card>
        ))}
      </div>
      <p className="mt-4 text-sm text-muted">
        Not feeling these? <button className="underline" onClick={() => go("profile")}>Edit your profile</button> and Pathwise will re-match.
      </p>
    </div>
  );
}
