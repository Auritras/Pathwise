"use client";
import { useEffect, useState } from "react";
import { Button, Card, ErrorBox, Meter, Rich, SectionHeader, Tag, Thinking, useAI } from "./ui";

// Flow: confidence self-rating → AI-written quiz → results → AI gap analysis.
export default function SkillCheck({ s, update, go }) {
  const { role, profile } = s;
  const quizAI = useAI();
  const gapAI = useAI();
  const [phase, setPhase] = useState(s.answers ? "results" : profile.confidence?._role === role.role ? "quiz" : "confidence");
  const [conf, setConf] = useState(() => (profile.confidence?._role === role.role ? profile.confidence : { _role: role.role }));
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState(s.answers || []);
  const [picked, setPicked] = useState(null);

  const loadQuiz = async () => {
    const data = await quizAI.run("quiz", { profile, role });
    if (data?.questions?.length) update({ quiz: data.questions });
  };

  useEffect(() => {
    if (phase === "quiz" && !s.quiz && !quizAI.loading && !quizAI.error) loadQuiz();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const startQuiz = () => {
    update({ profile: { ...profile, confidence: conf } });
    setPhase("quiz");
  };

  const results = () => {
    const by = {};
    (s.quiz || []).forEach((q, i) => {
      const r = (by[q.skill] ||= { skill: q.skill, correct: 0, total: 0, levels: [] });
      r.total++;
      r.levels.push(q.level);
      if (answers[i] === q.answer) r.correct++;
    });
    return Object.values(by);
  };

  const analyze = async () => {
    const data = await gapAI.run("analyze", { profile: s.profile, role, results: results() });
    if (data?.skills) {
      update({ analysis: data, plan: null, done: {}, replanMsg: "", step: "gaps" });
      window.scrollTo({ top: 0 });
    }
  };

  const header = (
    <SectionHeader eyebrow={`Step 3 · Assess · ${role.role}`} title="Let's see what you really know">
      Self-assessment alone is unreliable. Rate your confidence, then take a short AI-written skill check — Pathwise compares the two.
    </SectionHeader>
  );

  if (phase === "confidence")
    return (
      <div>
        {header}
        <Card>
          <h2 className="mb-1 font-display text-xl">How confident are you in each skill?</h2>
          <p className="mb-5 text-sm text-muted">1 = never touched it, 5 = could teach it.</p>
          <div className="grid gap-3">
            {role.keySkills.map((k) => (
              <div key={k} className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3 last:border-0">
                <span className="text-sm font-medium">{k}</span>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setConf((c) => ({ ...c, [k]: n }))}
                      className={`h-8 w-8 rounded-full border text-sm ${conf[k] === n ? "border-accent bg-accent text-white" : conf[k] > n ? "border-accent-soft bg-accent-soft" : "border-line"}`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 flex justify-end">
            <Button onClick={startQuiz}>Start the skill check →</Button>
          </div>
        </Card>
      </div>
    );

  if (phase === "quiz") {
    if (quizAI.loading || (!s.quiz && !quizAI.error))
      return (
        <div>
          {header}
          <Thinking lines={[`Writing a skill check for ${role.role}…`, "Mixing easy, medium and hard questions", "Including questions to verify the skills you listed"]} />
        </div>
      );
    if (quizAI.error)
      return (
        <div>
          {header}
          <ErrorBox error={quizAI.error} onRetry={loadQuiz} />
        </div>
      );

    const q = s.quiz[idx];
    const answered = picked !== null;
    const next = () => {
      const a = [...answers];
      a[idx] = picked;
      setAnswers(a);
      setPicked(null);
      if (idx + 1 < s.quiz.length) setIdx(idx + 1);
      else {
        update({ answers: a });
        setPhase("results");
      }
    };
    return (
      <div>
        {header}
        <Card>
          <div className="mb-4 flex items-center justify-between text-xs text-muted">
            <span>Question {idx + 1} of {s.quiz.length}</span>
            <span className="flex gap-1.5"><Tag>{q.skill}</Tag><Tag tone={q.level === "hard" ? "bad" : q.level === "medium" ? "warn" : "good"}>{q.level}</Tag></span>
          </div>
          <Meter value={idx} max={s.quiz.length} />
          <h2 className="mt-5 mb-4 text-lg font-medium whitespace-pre-wrap"><Rich text={q.question} /></h2>
          <div className="grid gap-2">
            {q.options.map((o, i) => {
              const state = !answered ? "idle" : i === q.answer ? "right" : i === picked ? "wrong" : "idle";
              return (
                <button
                  key={i}
                  disabled={answered}
                  onClick={() => setPicked(i)}
                  className={`rounded-xl border px-4 py-3 text-left text-sm whitespace-pre-wrap transition-colors ${
                    state === "right" ? "border-accent bg-accent-soft" : state === "wrong" ? "border-danger bg-danger-soft" : "border-line hover:border-accent"
                  }`}
                >
                  <span className="mr-2 font-semibold text-muted">{"ABCD"[i]}</span>
                  <Rich text={o} />
                </button>
              );
            })}
          </div>
          {answered && (
            <div className="rise mt-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted">{picked === q.answer ? "Correct. " : "Not quite. "}<Rich text={q.explain} /></p>
              <Button onClick={next}>{idx + 1 < s.quiz.length ? "Next →" : "See results →"}</Button>
            </div>
          )}
        </Card>
      </div>
    );
  }

  // results
  const res = results();
  const total = s.quiz?.length || 0;
  const score = s.quiz ? s.quiz.filter((q, i) => s.answers?.[i] === q.answer).length : 0;
  if (gapAI.loading)
    return (
      <div>
        {header}
        <Thinking lines={["Comparing your confidence with your quiz evidence…", `Mapping your level against what a ${role.role} needs`, "Ranking your most important gaps"]} />
      </div>
    );
  return (
    <div>
      {header}
      <Card>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm text-muted">You scored</p>
            <p className="font-display text-4xl">{score}<span className="text-xl text-muted"> / {total}</span></p>
          </div>
          <Button
            variant="ghost"
            onClick={() => {
              update({ quiz: null, answers: null });
              setAnswers([]);
              setIdx(0);
              setPhase("quiz");
            }}
          >
            Retake with new questions
          </Button>
        </div>
        <div className="grid gap-3">
          {res.map((r) => {
            const c = s.profile.confidence?.[r.skill];
            return (
              <div key={r.skill} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1">
                <span className="text-sm font-medium">{r.skill}</span>
                <span className="text-xs text-muted">{r.correct}/{r.total} correct{c ? ` · you rated ${c}/5` : ""}</span>
                <div className="col-span-2"><Meter value={r.correct} max={r.total} tone={r.correct === r.total ? "accent" : r.correct ? "marker" : "danger"} /></div>
              </div>
            );
          })}
        </div>
        <div className="mt-6"><ErrorBox error={gapAI.error} onRetry={analyze} /></div>
        <div className="mt-4 flex justify-end">
          <Button onClick={analyze}>Analyse my skill gaps →</Button>
        </div>
      </Card>
    </div>
  );
}
