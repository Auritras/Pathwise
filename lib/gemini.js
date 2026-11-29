// Thin wrapper over the Google Gemini REST API (free tier via Google AI Studio key).
// Kept server-side only: the key never reaches the browser.

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const FALLBACK_MODEL = "gemini-flash-latest";

export class AIError extends Error {
  constructor(message, status = 500) {
    super(message);
    this.status = status;
  }
}

async function call(model, prompt, { json = true, temperature = 0.6 } = {}) {
  const res = await fetch(`${BASE}/${model}:generateContent`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-goog-api-key": process.env.GEMINI_API_KEY,
    },
    body: JSON.stringify({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        temperature,
        ...(json ? { responseMimeType: "application/json" } : {}),
      },
    }),
  });
  return res;
}

export async function generate(prompt, opts = {}) {
  if (!process.env.GEMINI_API_KEY) {
    throw new AIError(
      "GEMINI_API_KEY is not set. Get a free key at https://aistudio.google.com/apikey and add it to .env.local (or Vercel env vars).",
      500
    );
  }
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  let res = await call(model, prompt, opts);
  if (res.status === 404 && model !== FALLBACK_MODEL) {
    res = await call(FALLBACK_MODEL, prompt, opts);
  }
  if (res.status === 429) {
    throw new AIError("The free AI tier is busy (rate limit). Wait ~30 seconds and try again.", 429);
  }
  if (!res.ok) {
    const body = await res.text();
    throw new AIError(`AI request failed (${res.status}): ${body.slice(0, 300)}`, 502);
  }
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("") || "";
  if (!text) throw new AIError("The AI returned an empty response. Please try again.", 502);
  if (!opts.json && opts.json !== undefined) return text;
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
