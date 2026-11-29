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
        className="fixed right-4 bottom-4 z-30 flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-paper shadow-lg hover:bg-black"
        aria-expanded={open}
      >
        {open ? "Close coach" : "Ask your coach"}
      </button>
      {open && (
        <div className="rise fixed right-4 bottom-20 z-30 flex h-[70vh] max-h-[560px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-line bg-card shadow-xl">
          <div className="border-b border-line px-4 py-3">
            <p className="font-display text-lg">Pathwise coach</p>
            <p className="text-xs text-muted">Knows your profile, gaps and progress.</p>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {chat.length === 0 && (
              <div className="space-y-2">
                <p className="text-muted">Ask anything about your career plan. Try:</p>
                {STARTERS.map((q) => (
                  <button key={q} onClick={() => send(q)} className="block w-full rounded-xl border border-line px-3 py-2 text-left hover:border-accent">
                    {q}
                  </button>
                ))}
              </div>
            )}
            {chat.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-3 py-2 whitespace-pre-wrap ${m.role === "user" ? "ml-auto bg-accent text-white" : "bg-paper"}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className="w-fit rounded-2xl bg-paper px-3 py-2 text-muted">Thinking…</div>}
            {error && <div className="text-xs text-danger">{error}</div>}
            <div ref={end} />
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send();
            }}
            className="flex gap-2 border-t border-line p-3"
          >
            <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask your coach…" />
            <button className="rounded-full bg-accent px-4 text-sm text-white disabled:opacity-50" disabled={!text.trim() || loading}>
              Send
            </button>
          </form>
        </div>
      )}
    </>
  );
}
