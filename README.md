# CareerOS — An AI-Powered Career Operating System

**Live Demo:** [Add deployed demo URL here](#)

## The Problem

College students typically rely on disconnected tools across their career journey—a generic job portal, a standalone resume template, and an isolated AI chat window—with no shared context linking them. Because nothing is connected, students lack clarity on where they currently stand, which skill gap matters most, and whether their effort is actually improving placement readiness.

CareerOS solves this by uniting every stage from first year to placement into **one connected system** backed by a single shared student profile. Updating a skill rating, switching target roles, reviewing a resume, or finishing a mock interview immediately recalculates readiness, journey stage, next actions, roadmap priorities, and interview focus.

---

## Features

- **Onboarding & AI Role Matcher**: Collects name, year of study (1–4), branch, interests, and target role (`Software Developer`, `Data Analyst`, `ML Engineer`, `Web Developer`, `Cybersecurity Analyst`), plus a _"Not sure yet"_ mode powered by Gemini with keyword-based fallback.
- **Skill Gap Analyzer**: Interactive skill matrix ordered by role importance and gap impact (`None`, `Learning`, `Can use`, `Strong`).
- **Readiness Score & 4-Stage Journey Track**: Visual progress stepper across **Learn → Build → Prove → Apply** using the weighted formula `70% skills + 15% resume + 15% interview practice`, paired with the top 3 _"Do this next"_ recommendations.
- **12-Week AI Roadmap**: Generates three 4-week study and project blocks tailored to the student's year, target role, and largest current skill gaps (each with a skill focus, concrete build project, and free resource type).
- **Resume Reviewer**: Evaluates pasted resume text against the target role and current skill gaps, returning a 0–100 score (saved to readiness), strengths, gaps, and 3 measurable bullet rewrites.
- **Adaptive Mock Interview Coach**: Generates one technical or behavioural question at a time targeting weakest skills, scores answers 0–100, highlights what was good/missing, provides a stronger sample outline, and updates the profile interview average.
- **Role Fit Explorer**: Compares the student's shared skills across all 5 roles with match percentages and biggest missing skills.
- **Progress History**: Tracks readiness checkpoints over time in `localStorage` with an interactive chart and accessible data table view.
- **College View (Placement Cell Demo)**: Displays clearly labelled sample batch data for 42 students, including stage distribution, common skill gaps, average readiness by branch, and a filterable cohort roster.
- **Demo & Resilience**: One-click _"Load demo student"_ profile, _"Reset my data"_ control, and deterministic rule-based fallbacks if any Gemini API call fails.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide React
- **Backend & AI:** Node.js, Express, `@google/genai` SDK (`gemini-4-hydrogen` via server-side `/api/ai/*` routes)
- **Testing:** Vitest, React Testing Library, `@testing-library/jest-dom`, `@testing-library/user-event`, jsdom
- **Code Quality:** ESLint (flat config), TypeScript (`tsc --noEmit`), Prettier

---

## How to Install and Run

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment variables** (optional for local AI calls; rule-based fallbacks activate automatically if omitted)

   Copy `.env.example` to `.env` and set `GEMINI_API_KEY`:

   ```bash
   GEMINI_API_KEY="your_gemini_api_key"
   ```

3. **Run the development server** (Express backend + Vite middleware on port `3000`)

   ```bash
   npm run dev
   ```

4. **Build and run for production**

   ```bash
   npm run build
   npm start
   ```

---

## How to Run Tests & Linting

- **Run all unit and UI tests once:**

  ```bash
  npm test
  ```

- **Run tests in watch mode:**

  ```bash
  npm run test:watch
  ```

- **Run TypeScript type-checking and ESLint:**

  ```bash
  npm run lint
  ```

- **Check or apply Prettier formatting:**

  ```bash
  npm run format:check
  npm run format
  ```

### Test Files

- `src/tests/careerLogic.test.ts` — 22 unit tests covering pure scoring functions, skill fit percentages, gap ordering, resume scoring edge cases, interview scoring, 70/15/15 readiness calculation, journey stage thresholds, sanitization, and null/invalid input safety.
- `src/tests/App.test.tsx` — React Testing Library integration tests covering skip links, semantic landmarks, WAI-ARIA tablist keyboard navigation (`ArrowRight`, `Home`, `End`), live skill rating score updates, and empty-input validation messages on Resume and Interview tabs.

---

## Folder Structure

```text
.
├── server.ts                  # Express server + /api/ai/* Gemini proxy routes
├── vitest.config.ts           # Vitest + jsdom configuration
├── eslint.config.js           # ESLint flat config (TS, React Hooks, Prettier)
├── .prettierrc                # Prettier formatting rules
├── index.html                 # HTML entry with fonts and page metadata
└── src/
    ├── App.tsx                # Root shell, WAI-ARIA tablist, landmarks, skip link
    ├── main.tsx               # React entry point
    ├── styles/
    │   └── index.css          # Tailwind CSS v4, focus rings, reduced-motion rules
    ├── types/
    │   └── career.ts          # Shared TypeScript interfaces & domain types
    ├── data/
    │   └── careerData.ts      # Placeholder role/skill catalog, demo & sample batch data
    ├── logic/
    │   └── careerLogic.ts     # Pure scoring, gap analysis, readiness & fallback logic
    ├── hooks/
    │   └── useCareerStore.ts  # Unified localStorage state & memoised selectors
    ├── services/
    │   └── careerApi.ts       # Typed API client with rule-based fallbacks
    ├── components/
    │   ├── OnboardingView.tsx # Profile setup, role selection & AI role matcher
    │   ├── DashboardView.tsx  # Journey track, readiness summary & Do this next
    │   ├── JourneyTrack.tsx   # 4-stage visual progression stepper
    │   ├── ProgressChart.tsx  # SVG readiness chart + toggleable data table
    │   ├── SkillsView.tsx     # Interactive skill matrix ordered by gap impact
    │   ├── RoadmapView.tsx    # 12-week 4-week-block study & project roadmap
    │   ├── RoleFitView.tsx    # Cross-role skill comparison explorer
    │   ├── ResumeView.tsx     # Resume draft reviewer & bullet rewrites
    │   ├── InterviewView.tsx  # Adaptive single-question mock interview coach
    │   └── CollegeView.tsx    # Clearly labelled sample placement-cell analytics
    └── tests/
        ├── setup.ts           # Testing Library matchers & localStorage cleanup
        ├── careerLogic.test.ts# Pure business-logic unit tests
        └── App.test.tsx       # UI interaction & accessibility tests
```

---

## Accessibility

CareerOS was designed to meet **WCAG 2.1 Level AA** accessibility standards:

- **WAI-ARIA Tabs Pattern:** Workspace navigation uses `role="tablist"`, `role="tab"` with `aria-selected` and `aria-controls`, `role="tabpanel"` with `aria-labelledby`, roving `tabindex`, and full `ArrowLeft` / `ArrowRight` / `ArrowUp` / `ArrowDown` / `Home` / `End` keyboard navigation.
- **Skip Link & Semantic Landmarks:** Includes a _"Skip to main content"_ link as the first focusable element targeting `#main-content`, plus `<header>`, `<nav>`, `<main>`, and `<footer>` landmarks and a strict single-`<h1>` heading hierarchy per view.
- **Screen Reader Announcements & Labels:** All inputs, selects, textareas, and radiogroups carry explicit labels (`<label>` or `aria-label` / `aria-labelledby`). Validation alerts, resume scores, skill readiness updates, and interview coaching feedback are placed inside `aria-live="polite"` or `role="alert"` regions.
- **WCAG AA Contrast (Light & Dark Mode):** Secondary text, status indicators, buttons, and placeholders meet 4.5:1+ normal-text and 3:1+ large-text contrast ratios in both light and system dark modes.
- **Non-Color Status Signaling:** Every green, teal, or amber status is paired with explicit descriptive text and icons (never colour alone).
- **Keyboard Focus, Touch Targets & Reduced Motion:** All interactive elements provide clear `:focus-visible` outlines, mobile touch targets meet `44x44px` minimum sizing, `@media (prefers-reduced-motion: reduce)` disables non-essential transitions, and the readiness chart includes an accessible data table alternative.

---

_Disclaimer: CareerOS guidance is a planning aid and does not guarantee hiring or placement outcomes._
