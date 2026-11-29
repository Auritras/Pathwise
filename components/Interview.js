"use client";
import { useEffect, useState } from "react";
import { Button, Card, ErrorBox, Rich, SectionHeader, Spinner, Tag, Thinking, useAI } from "./ui";

export default function Interview({ s, update }) {
  const { role, profile, analysis, interview } = s;
  const { run, loading, error } = useAI();

  const load = async () => {
    const data = await run("interview", { profile, role, analysis });
    if (data?.questions) update({ interview: data });
  };

  useEffect(() => {
    if (!interview && !loading && !error) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const header = (
    <SectionHeader eyebrow={`Step 8 · Get ready · ${role.role}`} title="Interview prep, tailored to you">
      Questions weighted toward your gaps. Write an answer and Pathwise scores it like a real interviewer.
    </SectionHeader>
  );

  if (loading || (!interview && !error))
    return (
      <div>
        {header}
        <Thinking lines={["Preparing interview questions…", "Weighting technical questions toward your gaps"]} />
      </div>
    );
  if (!interview)
    return (
      <div>
        {header}
        <ErrorBox error={error} onRetry={load} />
      </div>
    );

  return (
    <div>
      {header}
      <div className="grid gap-4 lg:grid-cols-[1fr_18rem]">
        <div className="space-y-4">
          {interview.questions.map((q) => (
            <Question key={q.question} q={q} role={role} />
          ))}
        </div>
        <div className="space-y-4">
          <Card>
            <h2 className="mb-3 font-display text-lg">Tips for you</h2>
            <ul className="space-y-2 text-sm">{interview.tips.map((t) => <li key={t}>→ {t}</li>)}</ul>
          </Card>
          <Card>
            <h2 className="mb-3 font-display text-lg">Free resources</h2>
            <ul className="space-y-2 text-sm">
              {interview.resources.map((r) => (
                <li key={r.name}><b>{r.name}</b><br /><span className="text-muted">{r.for}</span></li>
              ))}
            </ul>
          </Card>
          <Button variant="ghost" className="w-full" onClick={() => update({ interview: null })}>New set of questions</Button>
        </div>
      </div>
    </div>
  );
}

function Question({ q, role }) {
  const [open, setOpen] = useState(false);
  const [answer, setAnswer] = useState("");
  const [fb, setFb] = useState(null);
  const { run, loading, error } = useAI();

  const score = async () => {
    const data = await run("feedback", { role, question: q.question, answer });
    if (data?.score) setFb(data);
  };

  return (
    <Card>
      <div className="mb-2 flex items-center gap-2">
        <Tag tone={q.type === "technical" ? "warn" : q.type === "project" ? "good" : "plain"}>{q.type}</Tag>
        <span className="text-xs text-muted">{q.why}</span>
      </div>
      <h3 className="font-medium"><Rich text={q.question} /></h3>
      <p className="mt-2 text-sm text-muted"><b className="text-ink">Hint:</b> {q.hint}</p>
      {!open ? (
        <button onClick={() => setOpen(true)} className="mt-3 text-sm font-medium text-accent underline-offset-2 hover:underline">
          Practise this answer →
        </button>
      ) : (
        <div className="rise mt-3">
          <textarea className="input min-h-24" value={answer} onChange={(e) => setAnswer(e.target.value)} placeholder="Type your answer as you'd say it…" />
          <div className="mt-2"><ErrorBox error={error} onRetry={score} /></div>
          <div className="mt-2 flex justify-end">
            {loading ? <Spinner label="Scoring your answer…" /> : <Button disabled={answer.trim().length < 15} onClick={score}>Get feedback</Button>}
          </div>
          {fb && (
            <div className="rise mt-4 rounded-xl border border-line bg-paper p-4 text-sm">
              <p className="font-display text-2xl">{fb.score}<span className="text-sm text-muted">/10</span></p>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <div><p className="text-xs font-medium text-accent">What worked</p><ul className="mt-1 space-y-1">{fb.good.map((x) => <li key={x}>✓ {x}</li>)}</ul></div>
                <div><p className="text-xs font-medium text-danger">Improve</p><ul className="mt-1 space-y-1">{fb.improve.map((x) => <li key={x}>→ {x}</li>)}</ul></div>
              </div>
              <p className="mt-3 text-xs font-medium text-muted">A stronger answer</p>
              <p className="mt-1">{fb.betterAnswer}</p>
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
