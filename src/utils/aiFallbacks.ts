import {
  ALL_ROLES,
  ROLE_DEFINITIONS,
  SKILLS_CATALOG,
} from "../data/rolesAndSkills";
import type {
  InterviewFeedback,
  InterviewQuestion,
  ResumeReviewResult,
  RoadmapBlock,
  RoadmapData,
  RoleSuggestionResponse,
  SkillGapItem,
  StudentProfile,
  TargetRole,
} from "../types/career";

export function fallbackSuggestRoles(interests: string): RoleSuggestionResponse {
  const text = interests.toLowerCase();
  const scores: Record<TargetRole, { score: number; matches: string[] }> = {
    "Software Developer": { score: 1, matches: [] },
    "Data Analyst": { score: 1, matches: [] },
    "ML Engineer": { score: 1, matches: [] },
    "Web Developer": { score: 1, matches: [] },
    "Cybersecurity Analyst": { score: 1, matches: [] },
  };

  const rules: Array<{ role: TargetRole; words: string[]; label: string }> = [
    { role: "Web Developer", words: ["web", "ui", "ux", "frontend", "react", "css", "design", "app", "website"], label: "User interfaces & web apps" },
    { role: "Data Analyst", words: ["data", "sql", "chart", "excel", "analytics", "business", "dashboard", "insight"], label: "Data insights & reporting" },
    { role: "ML Engineer", words: ["ai", "ml", "machine learning", "model", "neural", "python", "vision", "nlp"], label: "AI & predictive modelling" },
    { role: "Cybersecurity Analyst", words: ["security", "cyber", "network", "hack", "privacy", "linux", "ctf", "auth"], label: "Security & networks" },
    { role: "Software Developer", words: ["backend", "algorithm", "dsa", "system", "java", "c++", "api", "coding"], label: "Core software & algorithms" },
  ];

  for (const rule of rules) {
    for (const w of rule.words) {
      if (text.includes(w)) {
        scores[rule.role].score += 2;
        if (!scores[rule.role].matches.includes(rule.label)) {
          scores[rule.role].matches.push(rule.label);
        }
      }
    }
  }

  const ranked = ALL_ROLES.map((role) => ({
    role,
    score: scores[role].score,
    matches: scores[role].matches,
  }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  return {
    rationale:
      "Suggested using keyword matching against your stated interests (rule-based fallback).",
    isFallback: true,
    suggestions: ranked.map((item) => ({
      role: item.role,
      fitReason: ROLE_DEFINITIONS[item.role].summary,
      matchingInterests:
        item.matches.length > 0
          ? item.matches
          : ROLE_DEFINITIONS[item.role].focusAreas.slice(0, 2),
    })),
  };
}

export function fallbackGenerateRoadmap(
  profile: StudentProfile,
  skillGaps: SkillGapItem[]
): RoadmapData {
  const role = (profile.targetRole || "Software Developer") as TargetRole;
  const topThree = skillGaps.filter((g) => g.gapScore > 0).slice(0, 3);
  const chosen =
    topThree.length >= 3
      ? topThree
      : skillGaps.slice(0, 3);

  const labels = ["Weeks 1–4", "Weeks 5–8", "Weeks 9–12"];
  const blocks: RoadmapBlock[] = chosen.map((gap, index) => ({
    blockLabel: labels[index],
    focusSkill: gap.name,
    whyItMatters: `${gap.importance} skill for ${role} — currently rated "${gap.currentLevel.replace("_", " ")}".`,
    weeklyGoals: [
      `Review core concepts of ${gap.name} with short daily study notes.`,
      `Complete 3 focused practice exercises applying ${gap.name}.`,
      `Integrate ${gap.name} into a small working project milestone and document what you learned.`,
    ],
    projectTitle: `${gap.name} Mini-Project for ${role}`,
    projectDescription: `Build a small, self-contained Year ${profile.year} portfolio piece demonstrating ${gap.name} end to end with a clear README.`,
    resourceType: "Official documentation, interactive practice sandboxes, and open-access university lectures",
  }));

  return {
    summary: `Rule-based 12-week fallback roadmap for ${role} (Year ${profile.year}), ordered by your highest-weight skill gaps.`,
    blocks,
    generatedAt: new Date().toISOString(),
    forRole: role,
    isFallback: true,
  };
}

export function fallbackResumeReview(
  resumeText: string,
  targetRole: TargetRole,
  weakestSkills: string[]
): ResumeReviewResult {
  const lower = resumeText.toLowerCase();
  const roleDef = ROLE_DEFINITIONS[targetRole];

  let matchedSkills = 0;
  const missingRoleSkills: string[] = [];

  for (const req of roleDef.skills) {
    const meta = SKILLS_CATALOG[req.skillId];
    const hit = meta.keywords.some((kw) => lower.includes(kw));
    if (hit) {
      matchedSkills += 1;
    } else {
      missingRoleSkills.push(meta.name);
    }
  }

  const hasNumbers = /\d+%|\d+\+|\b\d+\s*(ms|sec|users|students|records|tests|hours)\b/i.test(
    resumeText
  );
  const hasActionVerbs = /\b(built|created|designed|implemented|analysed|automated|tested|improved|led)\b/i.test(
    resumeText
  );
  const wordCount = resumeText.trim().split(/\s+/).length;

  let score = 30 + Math.round((matchedSkills / roleDef.skills.length) * 45);
  if (hasNumbers) score += 12;
  if (hasActionVerbs) score += 8;
  if (wordCount >= 120) score += 5;
  score = Math.max(20, Math.min(92, score));

  const strengths: string[] = [];
  if (matchedSkills > 0) {
    strengths.push(`Includes ${matchedSkills} of ${roleDef.skills.length} skill signals relevant to ${targetRole}.`);
  }
  if (hasActionVerbs) {
    strengths.push("Uses direct action verbs to describe project work.");
  }
  if (hasNumbers) {
    strengths.push("Contains measurable numbers or concrete scope indicators.");
  }
  if (strengths.length === 0) {
    strengths.push("Provides an initial draft you can now tailor with role keywords and outcomes.");
  }

  const gapsAgainstRole: string[] = [];
  if (missingRoleSkills.length > 0) {
    gapsAgainstRole.push(
      `Missing visible evidence of key ${targetRole} skills: ${missingRoleSkills.slice(0, 3).join(", ")}.`
    );
  }
  if (!hasNumbers) {
    gapsAgainstRole.push("Bullets lack measurable impact (counts, latency, accuracy, or scale).");
  }
  if (weakestSkills.length > 0) {
    gapsAgainstRole.push(
      `Your current Skill Analyzer gaps (${weakestSkills.slice(0, 2).join(", ")}) are not yet backed by project proof.`
    );
  }

  return {
    score,
    strengths,
    gapsAgainstRole,
    rewrites: [
      {
        originalOrFocus: "Project impact framing",
        improvedBullet: `Built a ${targetRole} project integrating ${missingRoleSkills[0] || roleDef.focusAreas[0]}, improving task completion reliability across [N] test scenarios.`,
        impactNote: "Pairs a role-relevant skill with a measurable verification count.",
      },
      {
        originalOrFocus: "Technical depth & tooling",
        improvedBullet: `Implemented core workflow using ${roleDef.focusAreas.slice(0, 2).join(" and ")}, reducing manual effort by [X]% during peer testing.`,
        impactNote: "Replaces vague descriptions with concrete tools and outcomes.",
      },
      {
        originalOrFocus: "Testing & collaboration",
        improvedBullet: `Collaborated via Git pull requests and added [10+] validation checks to catch edge-case errors before demo day.`,
        impactNote: "Highlights engineering discipline valued in student placements.",
      },
    ],
    reviewedAt: new Date().toISOString(),
    forRole: targetRole,
    isFallback: true,
  };
}

export function fallbackInterviewQuestion(
  targetRole: TargetRole,
  weakestSkills: string[],
  previousQuestions: string[],
  mode: "mixed" | "technical" | "behavioural"
): InterviewQuestion {
  const focusSkill = weakestSkills[0] || ROLE_DEFINITIONS[targetRole].focusAreas[0];

  const technicalPool: InterviewQuestion[] = [
    {
      question: `In a ${targetRole} project, how would you apply ${focusSkill} to solve a real bottleneck or prevent common errors? Walk through an example.`,
      category: "Technical",
      targetSkill: focusSkill,
      difficulty: "Foundational",
      hint: "Explain the problem first, your design choice, and one trade-off or edge case.",
      isFallback: true,
    },
    {
      question: `Imagine a teammate's code works on small sample inputs but slows down or fails as data grows. How would you diagnose and fix it using ${focusSkill}?`,
      category: "Technical",
      targetSkill: focusSkill,
      difficulty: "Intermediate",
      hint: "Mention how you reproduce the issue, measure complexity/queries, and verify the fix.",
      isFallback: true,
    },
  ];

  const behaviouralPool: InterviewQuestion[] = [
    {
      question:
        "Tell me about a time you got stuck on a difficult bug or concept in a college project. How did you get unstuck, and what changed in how you work afterward?",
      category: "Behavioural",
      targetSkill: "Debugging & Learning Agility",
      difficulty: "Foundational",
      hint: "Use Situation, Task, Action, and Result (STAR) with one concrete takeaway.",
      isFallback: true,
    },
    {
      question:
        "Describe a team assignment where two members disagreed on how to build a feature. How did you resolve it without delaying delivery?",
      category: "Behavioural",
      targetSkill: "Team Communication",
      difficulty: "Foundational",
      hint: "Focus on listening, comparing trade-offs objectively, and the final outcome.",
      isFallback: true,
    },
  ];

  const pool =
    mode === "technical"
      ? technicalPool
      : mode === "behavioural"
      ? behaviouralPool
      : [...technicalPool, ...behaviouralPool];

  const fresh = pool.find((q) => !previousQuestions.includes(q.question));
  return fresh ?? pool[0];
}

export function fallbackInterviewFeedback(
  category: "Technical" | "Behavioural",
  targetSkill: string,
  answer: string
): InterviewFeedback {
  const words = answer.trim().split(/\s+/).length;
  const hasExample = /\b(when|because|example|project|built|tested|measured|result)\b/i.test(answer);
  const hasStructure = words >= 35;

  let score = 42;
  if (words >= 25) score += 15;
  if (words >= 55) score += 10;
  if (hasExample) score += 15;
  if (hasStructure) score += 8;
  score = Math.min(88, score);

  return {
    score,
    whatWasGood: [
      words >= 25
        ? "Provided a clear, readable response covering the main point."
        : "Directly addressed the prompt.",
      hasExample
        ? "Included concrete context or reasoning rather than only abstract definitions."
        : "Kept the explanation concise.",
    ],
    whatWasMissing: [
      !hasExample
        ? "Add one concrete project example or edge case to make your answer memorable."
        : "Clarify trade-offs or how you verified the final result.",
      category === "Behavioural"
        ? "Ensure the measurable Result (R in STAR) is stated explicitly at the end."
        : `Tie your explanation back to ${targetSkill} best practices and failure cases.`,
    ],
    sampleAnswerOutline:
      category === "Behavioural"
        ? [
            "Situation & Task: Briefly state the project context and the goal or constraint.",
            "Action: Explain the specific steps you took and why you chose that approach.",
            "Result: Share the outcome and one habit you kept for future projects.",
          ]
        : [
            `Core concept: Define the role of ${targetSkill} in one crisp sentence.`,
            "Concrete approach: Describe how you structure or debug it step by step.",
            "Edge case & verification: Mention one failure mode and how you test against it.",
          ],
    isFallback: true,
  };
}
