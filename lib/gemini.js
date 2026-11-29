// Thin wrapper over the Google Gemini REST API (free tier via Google AI Studio key).
// Kept server-side only: the key never reaches the browser.

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const PRIMARY = process.env.GEMINI_MODEL || "gemini-3.5-flash";
const FALLBACK = process.env.GEMINI_FALLBACK_MODEL || "gemini-3.1-flash-lite";
const TIMEOUT_MS = 25000; // two attempts must fit inside Vercel's 60s limit

export class AIError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

async function call(model, prompt, { json = true, temperature = 0.6 } = {}) {
  try {
    return await fetch(`${BASE}/${model}:generateContent`, {
      method: "POST",
      signal: AbortSignal.timeout(TIMEOUT_MS),
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": process.env.GEMINI_API_KEY,
      },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature,
          // Low thinking keeps answers fast (~2-6s) on the free tier.
          thinkingConfig: { thinkingLevel: "low" },
          ...(json ? { responseMimeType: "application/json" } : {}),
        },
      }),
    });
  } catch (e) {
    return { ok: false, status: e?.name === "TimeoutError" ? 504 : 503, text: async () => String(e?.message || e) };
  }
}

export async function generate(prompt, opts = {}) {
  if (!process.env.GEMINI_API_KEY) {
    throw new AIError(
      "GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com/apikey and add it to .env.local (or Vercel env vars).",
      500
    );
  }
  let res = await call(PRIMARY, prompt, opts);
  // Model retired, overloaded, rate-limited or slow → try the lighter model once.
  if (!res.ok && [400, 404, 429, 500, 503, 504].includes(res.status) && FALLBACK !== PRIMARY) {
    res = await call(FALLBACK, prompt, opts);
  }
  if (res.status === 429) {
    throw new AIError("The free AI tier is busy (rate limit). Wait ~30 seconds and try again.", 429);
  }
  if (res.status === 504) {
    throw new AIError("The AI took too long to respond. Please try again.", 504);
  }
  if (!res.ok) {
    const body = await res.text();
    throw new AIError(`AI request failed (${res.status}): ${body.slice(0, 300)}`, 502);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.filter((p) => !p.thought).map((p) => p.text || "").join("") || "";
  if (!text) throw new AIError("The AI returned an empty response. Please try again.", 502);
  if (opts.json === false) return text;
  return parseJSON(text);
}

function parseJSON(text) {
  const cleaned = text.replace(/^```(?:json)?\s*/i, "").replace(/```\s*$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.search(/[\[{]/);
    const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {}
    }
    throw new AIError("The AI returned malformed data. Please try again.", 502);
  }
}
