# Pathwise — your AI career companion

> Built for the **AI-Powered Career Development Hackathon 2026** (UnsaidTalks Education × Unstop).

Pathwise takes a student from *"I don't know what to do with my career"* to a **personalised, adaptive plan they can act on today**. It answers three questions:

1. **Where do I stand?** — profile + an AI-written skill check that *measures* what you know, not just what you claim.
2. **Where do I want to go?** — AI-matched tech career paths with an honest fit score.
3. **What do I do next?** — a gap analysis, a week-by-week roadmap sized to your free hours, portfolio projects, progress tracking and interview prep.

## 🎥 Demo video

**▶ [Watch the working demo](https://drive.google.com/file/d/10SNsqmWvn-CcSGKRFprLb9Th6qjP6GUV/view?usp=sharing)**

🌐 **Live app:** https://pathwise-mauve-mu.vercel.app

## Features

| # | Feature | What the AI does |
|---|---------|------------------|
| 1 | **Profile** | Education, skills, interests, goal, weekly hours, timeline. Lives behind the avatar in the header (one-click sample student for demos) |
| 2 | **Career discovery** | Recommends 3 roles with a 0–100 fit score, *why it fits you*, skills you already have, day-in-the-life and Indian market outlook |
| 3 | **Skill check** | You rate your confidence per skill, then take an 8-question quiz the AI writes for your target role (mixed difficulty, verifies the skills you listed) |
| 4 | **Gap analysis** | Combines quiz evidence with self-ratings → readiness score, per-skill *you now vs. role needs* chart, top gaps, and a calibration insight (e.g. *"you rated statistics 4/5 but missed both questions"*) |
| 5 | **Personalised roadmap** | Phases + concrete tasks with hour estimates that fit your weekly budget, free resources, and checkable milestones. Skips what you already know |
| 6 | **Adaptive re-planning** | Weekly check-in: tell Pathwise how it's going and it re-plans the remaining work (adds stretch tasks if you're ahead, simplifies if you're stuck) while keeping completed tasks |
| 7 | **Project recommendations** | 3 portfolio projects of rising difficulty, each tied to your gaps, with build steps and a "stand out to recruiters" tip |
| 8 | **Home dashboard** | Welcome screen for new visitors; for returning students: your next step, journey tracker, tasks, hours, milestones, phase-by-phase progress, projected readiness and time left at your pace |
| 9 | **Interview prep** | Questions weighted toward *your* gaps; write an answer and get a score, feedback and a model answer |
| 10 | **AI career coach** | Floating chat that knows your profile, gaps and progress |

### What makes it different
- **Measured, not self-reported:** most career tools trust what students say they know. Pathwise checks it and shows the gap between confidence and reality.
- **Adaptive roadmap:** the plan changes as you progress, so it doesn't go stale.
- **Honest and specific:** every recommendation cites the student's own profile or quiz results.
- **Free to run:** Google Gemini free tier + Vercel Hobby. No sign-up, and data stays in the browser.
- **Crafted UI:** a printed trail-map look with motion that means something — the route draws itself, milestones get stamped, the roadmap re-routes.

### Future scope
- Accounts + cloud sync (e.g. Supabase free tier) so progress follows you across devices.
- Live job-posting data to keep role skill requirements current.

## Tech stack

- **Next.js 15** (App Router, React 19) + **Tailwind CSS v4**
- **Google Gemini API** (`gemini-3.5-flash` with low thinking for speed, free tier via Google AI Studio) called from a server-side API route (`app/api/ai/route.js`), so the key is never exposed to the browser
- JSON-mode prompting with per-feature prompt templates (`lib/prompts.js`)
- `localStorage` for persistence (no database needed)
- Deployed on **Vercel** (free Hobby plan)

### AI tools / APIs used
- **Google Gemini API** (`gemini-3.5-flash`, falls back to `gemini-3.1-flash-lite` if the primary is busy, slow or rate-limited) for career matching, quiz generation, gap analysis, roadmap generation, adaptive re-planning, interview questions, answer feedback and coach chat.
- Built with help from **Claude Code** (AI coding assistant).

## Run locally

```bash
git clone https://github.com/Auritras/Pathwise.git
cd Pathwise
npm install
cp .env.example .env.local   # then paste your key
npm run dev                  # http://localhost:3000
```

Get a **free** Gemini API key (no card needed) at <https://aistudio.google.com/apikey> and set it in `.env.local`:

```
GEMINI_API_KEY=your_key_here
```

## Deploy (free)

1. Import the repo at <https://vercel.com/new>.
2. Add the environment variable `GEMINI_API_KEY`.
3. Deploy. The API route uses `maxDuration = 60`, which the Hobby plan allows.

## Project structure

```
app/
  page.js            # app shell, step navigation, localStorage state
  api/ai/route.js    # single AI endpoint: { action, ...payload }
components/          # Onboarding, Careers, SkillCheck, GapAnalysis, Roadmap,
                     # Projects, Dashboard, Interview, Coach, ui helpers
lib/
  gemini.js          # Gemini REST client (JSON mode, rate-limit handling)
  prompts.js         # prompt templates for every AI feature
```

## How the AI flow works

```
Profile ──► match ──► choose role ──► confidence + quiz ──► analyze
                                                               │
          coach ◄── dashboard ◄── replan ◄── roadmap + projects ◄── plan
                                        interview ──► feedback
```

Each step's output feeds into the next prompt, so the analysis uses the quiz results, the roadmap uses the gap analysis, and re-planning uses actual progress plus the student's check-in note.

## License

MIT
