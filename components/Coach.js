"use client";
import { useEffect, useRef, useState } from "react";
import { allTasks } from "./Roadmap";
import { useAI } from "./ui";

const STARTERS = ["What should I focus on this week?", "Am I on track for an internship?", "How do I explain my gaps in an interview?"];

export default function Coach({ s, update }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const { run, loading, error } = useAI();
  const end = useRef(null);
  const chat = s.chat || [];

  useEffect(() => {
    end.current?.scrollIntoView({ behavior: "smooth" });
  }, [chat.length, open, loading]);

  const send = async (msg) => {
    const m = (msg ?? text).trim();
    if (!m || loading) return;
    const messages = [...chat, { role: "user", text: m }].slice(-12);
    update({ chat: messages });
    setText("");
    const tasks = allTasks(s.plan);
    const done = tasks.filter((t) => s.done?.[t.title]);
    const progress = tasks.length ? `${done.length}/${tasks.length} roadmap tasks done; recently: ${done.slice(-3).map((t) => t.title).join("; ") || "none"}` : "";
    const data = await run("coach", { profile: s.profile, role: s.role, analysis: s.analysis, progress, messages });
    if (data?.reply) update((prev) => ({ chat: [...prev.chat, { role: "coach", text: data.reply }] }));
  };

  return (
    <>
      <button
        onClick={() => setOpen((o) => !o)}
        className="press fixed right-4 bottom-4 z-30 flex items-center gap-2 rounded-full bg-marker px-5 py-3 text-sm font-bold text-ink"
        aria-expanded={open}
      >
        <span aria-hidden className={`inline-block transition-transform duration-300 ${open ? "rotate-45" : ""}`}>{open ? "+" : "✦"}</span>{open ? "Close coach" : "Ask your coach"}
      </button>
      {open && (
        <div className="unfold sheet fixed right-4 bottom-20 z-30 flex h-[70vh] max-h-[560px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden">
          <div className="border-b-2 border-ink bg-ink px-4 py-3 text-paper">
            <p className="font-display text-xl font-bold">Pathwise coach</p>
            <p className="text-xs text-paper/60">Knows your profile, gaps and progress.</p>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {chat.length === 0 && (
              <div className="space-y-2">
                <p className="text-muted">Ask anything about your career plan. Try:</p>
                {STARTERS.map((q) => (
                  <button key={q} onClick={() => send(q)} className="block w-full rounded-xl border-2 border-ink/20 px-3 py-2 text-left transition-all hover:-translate-y-0.5 hover:border-ink hover:bg-marker-soft">
                    {q}
                  </button>
                ))}
              </div>
            )}
            {chat.map((m, i) => (
              <div key={i} className={`bubble-in max-w-[85%] rounded-2xl border-2 border-ink px-3 py-2 whitespace-pre-wrap ${m.role === "user" ? "ml-auto rounded-br-sm bg-accent text-white" : "rounded-bl-sm bg-paper"}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className="bubble-in dot-typing w-fit rounded-2xl rounded-bl-sm border-2 border-ink bg-paper px-3 py-2.5" aria-label="Coach is typing"><span /><span /><span /></div>}
            {error && <div className="text-xs text-danger">{error}</div>}
            <div ref={end} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2 border-t-2 border-ink p-3"
          >
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask your coach…" />
            <button className="press rounded-full bg-accent px-4 text-sm font-semibold text-white" disabled={!text.trim() || loading}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
