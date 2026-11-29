import { generate, AIError } from "@/lib/gemini";
import { prompts } from "@/lib/prompts";

export const maxDuration = 60; // allowed on Vercel's free Hobby plan

const TEMPS = { quiz: 0.8, coach: 0.7, feedback: 0.4, analyze: 0.3 };

export async function POST(req) {
  try {
    const { action, ...input } = await req.json();
    const build = prompts[action];
    if (!build) return Response.json({ error: `Unknown action: ${action}` }, { status: 400 });
    const data = await generate(build(input), { temperature: TEMPS[action] ?? 0.6 });
    return Response.json(data);
  } catch (e) {
    const status = e instanceof AIError ? e.status : 500;
    return Response.json({ error: e.message || "Something went wrong" }, { status });
  }
}
