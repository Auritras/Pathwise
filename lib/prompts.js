// Prompt builders for every AI feature. Each returns a prompt that asks for strict JSON.

const SYSTEM = `You are Pathwise, an expert technology career mentor for Indian college students and fresh graduates.
You give specific, honest, actionable guidance grounded in the student's actual profile — never generic advice.
Always refer to the student's real skills, interests and constraints when you explain anything.
Write every student-facing sentence in the second person ("you", "your") — never refer to the student in the third person or assume their gender.
Respond ONLY with valid JSON matching the requested shape. No markdown, no commentary.`;

const profileBlock = (p) => `STUDENT PROFILE
- Name: ${p.name || "Student"}
- Education: ${p.education || "unspecified"} (${p.year || "year unspecified"})
- Current skills (self-reported): ${(p.skills || []).join(", ") || "none listed"}
- Interests: ${(p.interests || []).join(", ") || "none listed"}
- Career goal: ${p.goal || "Not sure yet"}
- Experience level: ${p.experience || "Beginner"}
- Learning time available: ${p.hoursPerWeek || 8} hours/week
- Target timeline: ${p.weeks || 12} weeks
- Anything else: ${p.notes || "-"}`;

export const prompts = {
  match: ({ profile }) => `${SYSTEM}

${profileBlock(profile)}

TASK: Recommend exactly 3 technology career paths that best fit this student. If they named a goal, include it (unless it is clearly a poor fit — then explain kindly) and add 2 alternatives.
Score fit 0-100 based on their current skills, interests and education. Be honest: a beginner should not get 95.

JSON shape:
{
  "summary": "2 sentences on where this student stands today, referencing their profile",
  "careers": [
    {
      "role": "e.g. AI/ML Engineer",
      "fit": 0-100,
      "why": "1-2 sentences linking THIS student's skills/interests to the role",
      "keySkills": ["6-8 core skills the role needs"],
      "alreadyHave": ["skills from their profile that transfer"],
      "dayInLife": "1 sentence on what the work actually looks like",
      "outlook": "1 short sentence on demand/entry salary range in India (approximate)"
    }
  ]
}`,

  quiz: ({ profile, role }) => `${SYSTEM}

${profileBlock(profile)}

TARGET ROLE: ${role.role}
KEY SKILLS FOR ROLE: ${role.keySkills.join(", ")}

TASK: Write a short diagnostic skill check (8 multiple-choice questions) that measures what this student REALLY knows for this role.
- Cover 5-6 different skills from the key skills list; include at least 2 questions on skills the student claims to have (to verify them).
- Mix difficulty: 3 easy, 3 medium, 2 hard. Practical and concrete (code reading, "what happens if", choosing the right tool) — not trivia.
- Exactly 4 options each, one correct.

JSON shape:
{
  "questions": [
    { "skill": "skill name from the list", "level": "easy|medium|hard", "question": "...", "options": ["a","b","c","d"], "answer": 0-3, "explain": "1 sentence why the answer is right" }
  ]
}`,

  analyze: ({ profile, role, results }) => `${SYSTEM}

${profileBlock(profile)}

TARGET ROLE: ${role.role}
KEY SKILLS FOR ROLE: ${role.keySkills.join(", ")}

SKILL CHECK RESULTS (per skill, correct/total, with difficulty):
${results.map((r) => `- ${r.skill}: ${r.correct}/${r.total} (${r.levels.join(", ")})`).join("\n")}
Student's self-confidence ratings (1-5): ${JSON.stringify(profile.confidence || {})}

TASK: Produce a skill gap analysis. Combine self-reported skills with the measured quiz evidence (quiz evidence wins when they disagree — say so).
Rate current level 0-5 and required entry-level 0-5 for each key skill.

JSON shape:
{
  "readiness": 0-100,
  "headline": "1 punchy sentence on their readiness for the role",
  "skills": [ { "name": "...", "current": 0-5, "required": 0-5, "status": "strong|developing|missing", "evidence": "short reason, cite quiz or profile" } ],
  "strengths": ["2-3 specific strengths"],
  "gaps": ["3 most important gaps, most critical first"],
  "insight": "1-2 sentences of honest, encouraging, specific insight (e.g. a mismatch between confidence and quiz)",
  "nextStep": "the single most useful thing to do this week"
}`,

  plan: ({ profile, role, analysis }) => `${SYSTEM}

${profileBlock(profile)}

TARGET ROLE: ${role.role}
GAP ANALYSIS: ${JSON.stringify({ skills: analysis.skills, gaps: analysis.gaps, strengths: analysis.strengths })}

TASK: Create a personalised learning roadmap for exactly ${profile.weeks || 12} weeks at ${profile.hoursPerWeek || 8} hours/week.
- Skip or compress what they already know; spend most time on the gaps.
- 4 to 6 phases. Each phase has 3-5 concrete tasks with realistic hour estimates that fit the weekly budget.
- Tasks must be actionable ("Build a REST API with Express that…", not "learn backend"). Mix learn / practice / build.
- Recommend FREE resources where possible (official docs, freeCodeCamp, CS50, Kaggle Learn, NPTEL, YouTube channel names).
- Also suggest 3 portfolio projects matched to their level that grow in difficulty, each tied to the gaps.

JSON shape:
{
  "phases": [
    { "weeks": "Weeks 1-3", "focus": "...", "goal": "what they can do by the end", "milestone": "a checkable proof (e.g. 'Push X to GitHub')",
      "tasks": [ { "title": "...", "type": "learn|practice|build", "hours": number, "resource": "specific free resource" } ] }
  ],
  "projects": [
    { "title": "...", "level": "Beginner|Intermediate|Advanced", "pitch": "1 sentence", "skills": ["..."], "steps": ["4-5 build steps"], "standout": "how to make it stand out to recruiters" }
  ]
}`,

  replan: ({ profile, role, phases, done, feedback }) => `${SYSTEM}

${profileBlock(profile)}

TARGET ROLE: ${role.role}
CURRENT ROADMAP: ${JSON.stringify(phases)}
COMPLETED TASK TITLES: ${JSON.stringify(done)}
STUDENT'S CHECK-IN NOTE: "${feedback || "no note"}"

TASK: Adapt the roadmap to the student's real progress. Keep completed tasks exactly as they are (same title) so they stay ticked.
Re-plan the remaining work: if they are ahead, add stretch tasks; if behind or struggling (see note), simplify, re-sequence or add support tasks. Keep the same total timeline.

JSON shape:
{
  "message": "2 sentences to the student explaining what you changed and why",
  "phases": [ same shape as the current roadmap ]
}`,

  interview: ({ profile, role, analysis }) => `${SYSTEM}

${profileBlock(profile)}

TARGET ROLE: ${role.role} (entry level / internship)
STRENGTHS: ${JSON.stringify(analysis?.strengths || [])}
GAPS: ${JSON.stringify(analysis?.gaps || [])}

TASK: Prepare this student for internship/entry-level interviews for this role.

JSON shape:
{
  "questions": [ { "question": "...", "type": "technical|behavioural|project", "why": "what the interviewer is testing", "hint": "how to structure a good answer" } ],
  "tips": ["4 specific tips for THIS student, e.g. how to frame their gaps honestly"],
  "resources": [ { "name": "free resource", "for": "what it helps with" } ]
}
Give 6 questions: 3 technical (weighted toward their gaps), 2 behavioural, 1 about their projects.`,

  feedback: ({ role, question, answer }) => `${SYSTEM}

ROLE: ${role.role}
INTERVIEW QUESTION: ${question}
STUDENT'S ANSWER: """${answer}"""

TASK: Score the answer like a friendly but rigorous interviewer.
JSON shape:
{ "score": 1-10, "good": ["what worked"], "improve": ["specific improvements"], "betterAnswer": "a model answer in 3-5 sentences that the student could realistically give" }`,

  coach: ({ profile, role, analysis, progress, messages }) => `${SYSTEM}

${profileBlock(profile)}
TARGET ROLE: ${role?.role || "not chosen yet"}
READINESS: ${analysis?.readiness ?? "unknown"} / 100, GAPS: ${JSON.stringify(analysis?.gaps || [])}
PROGRESS: ${progress || "no tasks completed yet"}

You are chatting with this student as their career coach. Keep replies short (under 120 words), warm, specific to their profile and actionable.

CONVERSATION:
${messages.map((m) => `${m.role === "user" ? "Student" : "Coach"}: ${m.text}`).join("\n")}

JSON shape: { "reply": "your next message" }`,
};
