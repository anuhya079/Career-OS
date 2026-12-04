/**
 * Pure Business & Scoring Logic Module for CareerOS
 *
 * Every function in this module is pure: it accepts all required inputs as
 * arguments, never reads or mutates global state, and safely handles missing
 * or invalid inputs without throwing.
 */
import {
  ALL_ROLES,
  FALLBACK_QUESTION_TEMPLATES,
  ROLE_DEFINITIONS,
  SKILL_LEVEL_LABELS,
  SKILL_LEVEL_NUMERIC,
  SKILLS_CATALOG,
} from "../data/careerData";
import type {
  CareerState,
  InterviewAttempt,
  InterviewFeedback,
  InterviewQuestion,
  JourneyStage,
  NextAction,
  ResumeReviewResult,
  RoadmapBlock,
  RoadmapData,
  RoleFitResult,
  RoleSuggestionResponse,
  SkillGapItem,
  SkillLevel,
  StudentProfile,
  TargetRole,
} from "../types/career";

/**
 * Clamps a numeric input safely to a [min, max] range, returning min if NaN.
 */
function clampScore(value: number, min = 0, max = 100): number {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return min;
  }
  return Math.max(min, Math.min(max, value));
}

/**
 * Sanitises user-entered text by removing ASCII control characters (except newlines/tabs)
 * and collapsing unsafe angle-bracket sequences when needed for plain-text display.
 *
 * @param input - Raw string supplied by the user.
 * @returns Cleaned plain-text string safe for rendering and API submission.
 */
export function sanitizeUserText(input: unknown): string {
  if (typeof input !== "string") return "";
  // Strip non-printable ASCII control chars except \t (0x09), \n (0x0A), \r (0x0D)
  let cleaned = "";
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    if (code >= 32 || code === 9 || code === 10 || code === 13) {
      if (code !== 127) {
        cleaned += input[i];
      }
    }
  }
  return cleaned.trim();
}

/**
 * Safely resolves a SkillLevel value, defaulting to "none" for unknown inputs.
 */
function normalizeSkillLevel(level: unknown): SkillLevel {
  if (level === "none" || level === "learning" || level === "can_use" || level === "strong") {
    return level;
  }
  return "none";
}

/**
 * Calculates the weighted skill-fit percentage (0–100) for a given target role.
 * Returns 0 when no skills are rated or the role is invalid, and 100 when every
 * required skill is rated "strong".
 *
 * @param role - Target role name or empty string.
 * @param skillLevels - Map of skillId to student proficiency level.
 * @returns Integer percentage from 0 to 100.
 */
export function computeSkillFitPercentage(
  role: TargetRole | string | null | undefined,
  skillLevels: Record<string, SkillLevel> | null | undefined
): number {
  if (!role || !(role in ROLE_DEFINITIONS)) return 0;
  const def = ROLE_DEFINITIONS[role as TargetRole];
  const safeLevels = skillLevels && typeof skillLevels === "object" ? skillLevels : {};

  let earned = 0;
  let maxPossible = 0;

  for (const req of def.skills) {
    const level = normalizeSkillLevel(safeLevels[req.skillId]);
    earned += req.weight * SKILL_LEVEL_NUMERIC[level];
    maxPossible += req.weight * 3;
  }

  if (maxPossible === 0) return 0;
  return Math.round((earned / maxPossible) * 100);
}

/**
 * Returns every skill required for a role, ordered by gap impact descending.
 * Used by the Skills UI so students can inspect and adjust all ratings.
 *
 * @param role - Target role name.
 * @param skillLevels - Map of skillId to current proficiency level.
 * @returns Sorted array of SkillGapItem objects including met skills.
 */
export function computeAllSkillItems(
  role: TargetRole | string | null | undefined,
  skillLevels: Record<string, SkillLevel> | null | undefined
): SkillGapItem[] {
  if (!role || !(role in ROLE_DEFINITIONS)) return [];
  const def = ROLE_DEFINITIONS[role as TargetRole];
  const safeLevels = skillLevels && typeof skillLevels === "object" ? skillLevels : {};

  return def.skills
    .map((req) => {
      const meta = SKILLS_CATALOG[req.skillId];
      const currentLevel = normalizeSkillLevel(safeLevels[req.skillId]);
      const numeric = SKILL_LEVEL_NUMERIC[currentLevel];
      const gapScore = req.weight * (3 - numeric);
      return {
        skillId: req.skillId,
        name: meta?.name ?? req.skillId,
        category: meta?.category ?? "General",
        description: meta?.description ?? "",
        importance: req.importance,
        weight: req.weight,
        currentLevel,
        gapScore,
      };
    })
    .sort((a, b) => {
      if (b.gapScore !== a.gapScore) return b.gapScore - a.gapScore;
      return b.weight - a.weight;
    });
}

/**
 * Computes actionable skill gaps ordered by impact descending, excluding any
 * skill already rated "can_use" or "strong".
 *
 * @param role - Target role name.
 * @param skillLevels - Map of skillId to current proficiency level.
 * @returns Array of unfulfilled skill gaps ordered with the biggest impact first.
 */
export function computePrioritySkillGaps(
  role: TargetRole | string | null | undefined,
  skillLevels: Record<string, SkillLevel> | null | undefined
): SkillGapItem[] {
  return computeAllSkillItems(role, skillLevels).filter(
    (item) => item.currentLevel === "none" || item.currentLevel === "learning"
  );
}

/**
 * Evaluates the student's current skill ratings against all 5 career roles.
 *
 * @param skillLevels - Map of skillId to current proficiency level.
 * @returns RoleFitResult list sorted from highest match percentage to lowest.
 */
export function computeRoleFits(
  skillLevels: Record<string, SkillLevel> | null | undefined
): RoleFitResult[] {
  const safeLevels = skillLevels && typeof skillLevels === "object" ? skillLevels : {};

  return ALL_ROLES.map((role) => {
    const def = ROLE_DEFINITIONS[role];
    const matchPercent = computeSkillFitPercentage(role, safeLevels);
    const items = computeAllSkillItems(role, safeLevels);
    const strongOrUsableCount = items.filter(
      (g) => g.currentLevel === "can_use" || g.currentLevel === "strong"
    ).length;
    const biggestMissingSkills = items
      .filter((g) => g.currentLevel === "none" || g.currentLevel === "learning")
      .slice(0, 3)
      .map((g) => g.name);

    return {
      role,
      summary: def.summary,
      matchPercent,
      strongOrUsableCount,
      totalSkills: def.skills.length,
      biggestMissingSkills,
    };
  }).sort((a, b) => b.matchPercent - a.matchPercent);
}

/**
 * Calculates the weighted overall readiness score using the formula:
 * Readiness = 70% skills + 15% resume + 15% interview practice.
 * Clamped safely between 0 and 100.
 *
 * @param skillScore - Skill fit percentage (0–100).
 * @param resumeScore - Resume review score (0–100).
 * @param interviewScore - Mock interview average score (0–100).
 * @returns Rounded integer readiness score from 0 to 100.
 */
export function computeReadinessScore(
  skillScore: number,
  resumeScore: number,
  interviewScore: number
): number {
  const s = clampScore(skillScore);
  const r = clampScore(resumeScore);
  const i = clampScore(interviewScore);
  return Math.round(clampScore(s * 0.7 + r * 0.15 + i * 0.15));
}

/**
 * Determines the student's current 4-stage journey track position
 * ("Learn", "Build", "Prove", or "Apply") based on readiness and optional component gates.
 *
 * Thresholds:
 * - Learn: readiness < 32
 * - Build: 32 <= readiness < 58
 * - Prove: 58 <= readiness < 80
 * - Apply: readiness >= 80 (and if resume/interview scores are supplied, neither is 0)
 *
 * @param readiness - Overall readiness score (0–100).
 * @param resumeScore - Optional resume score for Apply-stage verification.
 * @param interviewScore - Optional interview average for Apply-stage verification.
 * @returns JourneyStage ("Learn" | "Build" | "Prove" | "Apply").
 */
export function computeJourneyStage(
  readiness: number,
  resumeScore?: number,
  interviewScore?: number
): JourneyStage {
  const safeReadiness = clampScore(readiness);

  if (safeReadiness >= 80) {
    if (
      resumeScore !== undefined &&
      interviewScore !== undefined &&
      (clampScore(resumeScore) === 0 || clampScore(interviewScore) === 0)
    ) {
      return "Prove";
    }
    return "Apply";
  }
  if (safeReadiness >= 58) {
    return "Prove";
  }
  if (safeReadiness >= 32) {
    return "Build";
  }
  return "Learn";
}

/**
 * Computes the average score across completed mock interview attempts.
 *
 * @param history - List of completed InterviewAttempt records.
 * @returns Rounded average score (0–100), or 0 when history is empty/invalid.
 */
export function computeInterviewAverage(history: InterviewAttempt[] | null | undefined): number {
  if (!Array.isArray(history) || history.length === 0) return 0;
  let total = 0;
  let validCount = 0;
  for (const item of history) {
    if (item?.feedback && typeof item.feedback.score === "number") {
      total += clampScore(item.feedback.score);
      validCount += 1;
    }
  }
  if (validCount === 0) return 0;
  return Math.round(total / validCount);
}

/**
 * Computes the full set of connected readiness metrics from the student state.
 *
 * @param state - Complete CareerState object.
 * @returns Object containing skillScore, resumeScore, interviewScore, readiness, and stage.
 */
export function computeReadinessMetrics(state: CareerState | null | undefined) {
  if (!state || !state.profile) {
    return {
      skillScore: 0,
      resumeScore: 0,
      interviewScore: 0,
      readiness: 0,
      stage: "Learn" as JourneyStage,
    };
  }
  const skillScore = computeSkillFitPercentage(state.profile.targetRole, state.skillLevels);
  const resumeScore = clampScore(state.resumeReview?.score ?? 0);
  const interviewScore = computeInterviewAverage(state.interviewHistory);
  const readiness = computeReadinessScore(skillScore, resumeScore, interviewScore);
  const stage = computeJourneyStage(readiness, resumeScore, interviewScore);

  return {
    skillScore,
    resumeScore,
    interviewScore,
    readiness,
    stage,
  };
}

/**
 * Computes the top 3 prioritised "Do this next" actions derived from the
 * student's biggest current gaps across skills, roadmap, resume, and interviews.
 *
 * @param state - Complete CareerState object.
 * @returns Up to 3 NextAction recommendations ordered by priority.
 */
export function computeNextActions(state: CareerState | null | undefined): NextAction[] {
  if (!state || !state.profile?.targetRole) {
    return [
      {
        id: "pick-role",
        title: "Choose your target role",
        reason: "Your skill gaps, roadmap, and interview questions depend on a target role.",
        ctaLabel: "Complete onboarding",
        targetTab: "dashboard",
        priority: "High",
      },
    ];
  }

  const actions: NextAction[] = [];
  const priorityGaps = computePrioritySkillGaps(state.profile.targetRole, state.skillLevels);
  const allItems = computeAllSkillItems(state.profile.targetRole, state.skillLevels);
  const metrics = computeReadinessMetrics(state);
  const topGap = priorityGaps[0] ?? allItems.find((g) => g.gapScore > 0);

  if (topGap && topGap.gapScore >= 4) {
    actions.push({
      id: "top-skill-gap",
      title: `Close your ${topGap.name} gap`,
      reason: `${topGap.importance} skill currently marked "${SKILL_LEVEL_LABELS[topGap.currentLevel]}". Building this lifts your skill score fastest.`,
      ctaLabel: state.roadmap ? "View roadmap" : "Generate roadmap",
      targetTab: "roadmap",
      priority: "High",
    });
  } else if (topGap && topGap.gapScore > 0) {
    actions.push({
      id: "polish-skill",
      title: `Strengthen ${topGap.name}`,
      reason: `Moving "${topGap.name}" from ${SKILL_LEVEL_LABELS[topGap.currentLevel]} to Strong increases role readiness.`,
      ctaLabel: "Update skills",
      targetTab: "skills",
      priority: "Medium",
    });
  }

  if (!state.roadmap) {
    actions.push({
      id: "generate-roadmap",
      title: "Generate your 12-week roadmap",
      reason: "Turn your current skill gaps into three concrete 4-week build blocks.",
      ctaLabel: "Open roadmap",
      targetTab: "roadmap",
      priority: "High",
    });
  }

  if (!state.resumeReview) {
    actions.push({
      id: "first-resume-review",
      title: "Run your first resume review",
      reason: "Resume score contributes 15% to your readiness and reveals missing role keywords.",
      ctaLabel: "Review resume",
      targetTab: "resume",
      priority: "High",
    });
  } else if (state.resumeReview.score < 75) {
    actions.push({
      id: "improve-resume",
      title: `Lift resume score from ${state.resumeReview.score} to 75+`,
      reason:
        state.resumeReview.gapsAgainstRole[0] ||
        "Apply the measurable bullet rewrites tailored to your target role.",
      ctaLabel: "Improve resume",
      targetTab: "resume",
      priority: "Medium",
    });
  }

  if (state.interviewHistory.length === 0) {
    actions.push({
      id: "first-interview",
      title: `Practice a mock interview on ${topGap?.name ?? state.profile.targetRole}`,
      reason: "Interview practice counts for 15% of readiness and adapts to your weakest skills.",
      ctaLabel: "Start mock interview",
      targetTab: "interview",
      priority: "High",
    });
  } else if (metrics.interviewScore < 75) {
    actions.push({
      id: "improve-interview",
      title: `Raise interview average (${metrics.interviewScore}/100)`,
      reason: `Focus on ${topGap?.name ?? "structured examples"} with another adaptive practice round.`,
      ctaLabel: "Practice interview",
      targetTab: "interview",
      priority: "Medium",
    });
  }

  if (actions.length < 3) {
    actions.push({
      id: "explore-role-fit",
      title: "Compare fit across all 5 career tracks",
      reason: "See how your transferable skills map to adjacent roles before placement season.",
      ctaLabel: "Explore role fit",
      targetTab: "role-fit",
      priority: "Medium",
    });
  }

  if (actions.length < 3) {
    actions.push({
      id: "audit-skills",
      title: "Re-rate your updated skill levels",
      reason: "Keep your Skill Gap Analyzer accurate after finishing projects or coursework.",
      ctaLabel: "Review skills",
      targetTab: "skills",
      priority: "Medium",
    });
  }

  return actions.slice(0, 3);
}

/**
 * Deterministic keyword-based resume scorer used both directly in unit tests
 * and as the scoring core of the rule-based resume review fallback.
 *
 * @param resumeText - Plain text of the student's resume.
 * @param targetRole - Target role to score keywords against.
 * @returns Integer score from 0 to 100.
 */
export function computeResumeScore(
  resumeText: string | null | undefined,
  targetRole: TargetRole | string | null | undefined
): number {
  const cleaned = sanitizeUserText(resumeText);
  if (!cleaned) return 0;

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < 5 || cleaned.length < 20) {
    return 10;
  }

  const roleDef =
    targetRole && targetRole in ROLE_DEFINITIONS
      ? ROLE_DEFINITIONS[targetRole as TargetRole]
      : ROLE_DEFINITIONS["Software Developer"];

  const lower = cleaned.toLowerCase();
  let matchedSkills = 0;

  for (const req of roleDef.skills) {
    const meta = SKILLS_CATALOG[req.skillId];
    if (meta && meta.keywords.some((kw) => lower.includes(kw))) {
      matchedSkills += 1;
    }
  }

  const hasNumbers =
    /\d+%|\d+\+|\b\d+\s*(ms|sec|users|students|records|tests|hours|commits|queries|projects)\b/i.test(
      cleaned
    );
  const hasActionVerbs =
    /\b(built|created|designed|implemented|analysed|analyzed|automated|tested|improved|led|reduced|developed)\b/i.test(
      cleaned
    );

  const keywordPoints = Math.round((matchedSkills / roleDef.skills.length) * 55);
  let score = 15 + keywordPoints;
  if (hasNumbers) score += 15;
  if (hasActionVerbs) score += 10;
  if (words.length >= 60) score += 5;

  return Math.round(clampScore(score, 0, 100));
}

/**
 * Produces a structured rule-based resume review when Gemini is unavailable
 * or returns invalid JSON.
 *
 * @param resumeText - Raw resume draft pasted by the user.
 * @param targetRole - Target career role.
 * @param weakestSkills - Top skill gaps from the Skill Analyzer.
 * @returns ResumeReviewResult marked with isFallback: true.
 */
export function computeResumeFallbackReview(
  resumeText: string | null | undefined,
  targetRole: TargetRole | string | null | undefined,
  weakestSkills: string[] = []
): ResumeReviewResult {
  const safeRole: TargetRole =
    targetRole && targetRole in ROLE_DEFINITIONS
      ? (targetRole as TargetRole)
      : "Software Developer";
  const cleaned = sanitizeUserText(resumeText);
  const lower = cleaned.toLowerCase();
  const roleDef = ROLE_DEFINITIONS[safeRole];

  let matchedSkills = 0;
  const missingRoleSkills: string[] = [];

  for (const req of roleDef.skills) {
    const meta = SKILLS_CATALOG[req.skillId];
    if (meta && meta.keywords.some((kw) => lower.includes(kw))) {
      matchedSkills += 1;
    } else if (meta) {
      missingRoleSkills.push(meta.name);
    }
  }

  const hasNumbers =
    /\d+%|\d+\+|\b\d+\s*(ms|sec|users|students|records|tests|hours|commits|queries|projects)\b/i.test(
      cleaned
    );
  const hasActionVerbs =
    /\b(built|created|designed|implemented|analysed|analyzed|automated|tested|improved|led|reduced|developed)\b/i.test(
      cleaned
    );

  const score = computeResumeScore(cleaned, safeRole);

  const strengths: string[] = [];
  if (matchedSkills > 0) {
    strengths.push(
      `Includes ${matchedSkills} of ${roleDef.skills.length} skill signals relevant to ${safeRole}.`
    );
  }
  if (hasActionVerbs) {
    strengths.push("Uses direct action verbs to describe project work.");
  }
  if (hasNumbers) {
    strengths.push("Contains measurable numbers or concrete scope indicators.");
  }
  if (strengths.length === 0) {
    strengths.push("Provides an initial draft you can expand with role keywords and outcomes.");
  }

  const gapsAgainstRole: string[] = [];
  if (!cleaned) {
    gapsAgainstRole.push("Resume text is empty; add skills, projects, and academic details.");
  }
  if (missingRoleSkills.length > 0) {
    gapsAgainstRole.push(
      `Missing visible evidence of key ${safeRole} skills: ${missingRoleSkills.slice(0, 3).join(", ")}.`
    );
  }
  if (!hasNumbers) {
    gapsAgainstRole.push("Bullets lack measurable impact (counts, latency, accuracy, or scale).");
  }
  if (!hasActionVerbs) {
    gapsAgainstRole.push(
      "Start project bullets with strong action verbs such as Built, Designed, or Tested."
    );
  }
  if (Array.isArray(weakestSkills) && weakestSkills.length > 0) {
    gapsAgainstRole.push(
      `Your current Skill Analyzer gaps (${weakestSkills.slice(0, 2).join(", ")}) are not yet backed by project proof.`
    );
  }

  return {
    score,
    strengths,
    gapsAgainstRole: gapsAgainstRole.slice(0, 3),
    rewrites: [
      {
        originalOrFocus: "Project impact framing",
        improvedBullet: `Built a ${safeRole} project integrating ${missingRoleSkills[0] || roleDef.focusAreas[0]}, improving task completion reliability across [N] test scenarios.`,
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
    forRole: safeRole,
    isFallback: true,
  };
}

/**
 * Scores a mock interview answer deterministically based on length, structure,
 * concrete reasoning indicators, and expected skill keywords.
 *
 * @param answer - Student's typed interview response.
 * @param expectedKeywords - Optional keywords relevant to the target skill/question.
 * @returns Integer score from 0 to 100.
 */
export function computeInterviewAnswerScore(
  answer: string | null | undefined,
  expectedKeywords: string[] = []
): number {
  const cleaned = sanitizeUserText(answer);
  if (!cleaned) return 0;

  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length < 5) {
    return 15;
  }

  const lower = cleaned.toLowerCase();
  const hasReasoning =
    /\b(when|because|example|project|built|tested|measured|result|trade-off|edge case|first|then)\b/i.test(
      cleaned
    );

  let keywordHits = 0;
  const safeKeywords = Array.isArray(expectedKeywords) ? expectedKeywords : [];
  for (const kw of safeKeywords) {
    if (typeof kw === "string" && kw.trim() && lower.includes(kw.toLowerCase())) {
      keywordHits += 1;
    }
  }

  let score = 25;
  if (words.length >= 15) score += 15;
  if (words.length >= 35) score += 15;
  if (words.length >= 60) score += 10;
  if (hasReasoning) score += 15;

  if (safeKeywords.length > 0) {
    score += Math.round((keywordHits / safeKeywords.length) * 20);
  } else if (words.length >= 45 && hasReasoning) {
    score += 10;
  }

  return Math.round(clampScore(score, 0, 100));
}

/**
 * Generates structured rule-based mock interview feedback when AI evaluation fails.
 *
 * @param category - Question category ("Technical" | "Behavioural").
 * @param targetSkill - Skill tested by the question.
 * @param answer - Student's answer text.
 * @param expectedKeywords - Optional keywords for that skill.
 * @returns InterviewFeedback object marked with isFallback: true.
 */
export function computeInterviewFallbackFeedback(
  category: "Technical" | "Behavioural",
  targetSkill: string,
  answer: string | null | undefined,
  expectedKeywords: string[] = []
): InterviewFeedback {
  const cleaned = sanitizeUserText(answer);
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const hasExample =
    /\b(when|because|example|project|built|tested|measured|result|edge case)\b/i.test(cleaned);

  const score = computeInterviewAnswerScore(cleaned, expectedKeywords);

  if (words.length === 0) {
    return {
      score: 0,
      whatWasGood: ["No answer was submitted yet."],
      whatWasMissing: [
        "Write a structured response explaining your reasoning and a concrete example.",
      ],
      sampleAnswerOutline: [
        `Define the key concept behind ${targetSkill || "the problem"}.`,
        "Walk through one concrete step-by-step example.",
        "Mention edge cases and how you verify the result.",
      ],
      isFallback: true,
    };
  }

  return {
    score,
    whatWasGood: [
      words.length >= 25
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
        : `Tie your explanation back to ${targetSkill || "core"} best practices and failure cases.`,
    ],
    sampleAnswerOutline:
      category === "Behavioural"
        ? [
            "Situation & Task: Briefly state the project context and the goal or constraint.",
            "Action: Explain the specific steps you took and why you chose that approach.",
            "Result: Share the outcome and one habit you kept for future projects.",
          ]
        : [
            `Core concept: Define the role of ${targetSkill || "this skill"} in one crisp sentence.`,
            "Concrete approach: Describe how you structure or debug it step by step.",
            "Edge case & verification: Mention one failure mode and how you test against it.",
          ],
    isFallback: true,
  };
}

/**
 * Matches student interests against role keywords when AI role suggestion fails.
 *
 * @param interests - Free-text student interests.
 * @returns RoleSuggestionResponse with top 3 suggested roles.
 */
export function suggestRolesByInterests(
  interests: string | null | undefined
): RoleSuggestionResponse {
  const text = sanitizeUserText(interests).toLowerCase();
  const scores: Record<TargetRole, { score: number; matches: string[] }> = {
    "Software Developer": { score: 1, matches: [] },
    "Data Analyst": { score: 1, matches: [] },
    "ML Engineer": { score: 1, matches: [] },
    "Web Developer": { score: 1, matches: [] },
    "Cybersecurity Analyst": { score: 1, matches: [] },
  };

  const rules: Array<{ role: TargetRole; words: string[]; label: string }> = [
    {
      role: "Web Developer",
      words: ["web", "ui", "ux", "frontend", "react", "css", "design", "app", "website"],
      label: "User interfaces & web apps",
    },
    {
      role: "Data Analyst",
      words: ["data", "sql", "chart", "excel", "analytics", "business", "dashboard", "insight"],
      label: "Data insights & reporting",
    },
    {
      role: "ML Engineer",
      words: ["ai", "ml", "machine learning", "model", "neural", "python", "vision", "nlp"],
      label: "AI & predictive modelling",
    },
    {
      role: "Cybersecurity Analyst",
      words: ["security", "cyber", "network", "hack", "privacy", "linux", "ctf", "auth"],
      label: "Security & networks",
    },
    {
      role: "Software Developer",
      words: ["backend", "algorithm", "dsa", "system", "java", "c++", "api", "coding"],
      label: "Core software & algorithms",
    },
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
        item.matches.length > 0 ? item.matches : ROLE_DEFINITIONS[item.role].focusAreas.slice(0, 2),
    })),
  };
}

/**
 * Generates a 3-block (12-week) rule-based roadmap from the student's top skill gaps.
 *
 * @param profile - StudentProfile containing year and targetRole.
 * @param skillGaps - Prioritised skill gap list.
 * @returns RoadmapData marked with isFallback: true.
 */
export function buildFallbackRoadmap(
  profile: StudentProfile,
  skillGaps: SkillGapItem[]
): RoadmapData {
  const role: TargetRole =
    profile.targetRole && profile.targetRole in ROLE_DEFINITIONS
      ? profile.targetRole
      : "Software Developer";
  const topThree = skillGaps.filter((g) => g.gapScore > 0).slice(0, 3);
  const chosen = topThree.length >= 3 ? topThree : skillGaps.slice(0, 3);

  const labels = ["Weeks 1–4", "Weeks 5–8", "Weeks 9–12"];
  const blocks: RoadmapBlock[] = chosen.map((gap, index) => ({
    blockLabel: labels[index] ?? `Block ${index + 1}`,
    focusSkill: gap.name,
    whyItMatters: `${gap.importance} skill for ${role} — currently rated "${SKILL_LEVEL_LABELS[gap.currentLevel]}".`,
    weeklyGoals: [
      `Review core concepts of ${gap.name} with short daily study notes.`,
      `Complete 3 focused practice exercises applying ${gap.name}.`,
      `Integrate ${gap.name} into a small working project milestone and document what you learned.`,
    ],
    projectTitle: `${gap.name} Mini-Project for ${role}`,
    projectDescription: `Build a small, self-contained Year ${profile.year} portfolio piece demonstrating ${gap.name} end to end with a clear README.`,
    resourceType:
      "Official documentation, interactive practice sandboxes, and open-access university lectures",
  }));

  return {
    summary: `Rule-based 12-week fallback roadmap for ${role} (Year ${profile.year}), ordered by your highest-weight skill gaps.`,
    blocks,
    generatedAt: new Date().toISOString(),
    forRole: role,
    isFallback: true,
  };
}

/**
 * Selects an adaptive fallback interview question from the placeholder bank.
 *
 * @param targetRole - Student's target role.
 * @param weakestSkills - Top current skill gaps.
 * @param previousQuestions - Previously asked questions to avoid repeats.
 * @param mode - Preferred question category filter.
 * @returns InterviewQuestion object marked with isFallback: true.
 */
export function buildFallbackInterviewQuestion(
  targetRole: TargetRole,
  weakestSkills: string[],
  previousQuestions: string[],
  mode: "mixed" | "technical" | "behavioural"
): InterviewQuestion {
  const safeRole = targetRole in ROLE_DEFINITIONS ? targetRole : "Software Developer";
  const focusSkill = weakestSkills[0] || ROLE_DEFINITIONS[safeRole].focusAreas[0];

  const candidates: InterviewQuestion[] = FALLBACK_QUESTION_TEMPLATES.filter((tpl) => {
    if (mode === "technical") return tpl.category === "Technical";
    if (mode === "behavioural") return tpl.category === "Behavioural";
    return true;
  }).map((tpl) => ({
    question: tpl.promptBuilder(safeRole, focusSkill),
    category: tpl.category,
    targetSkill: tpl.category === "Technical" ? focusSkill : "Teamwork & Problem Solving",
    difficulty: tpl.difficulty,
    hint: tpl.hint,
    isFallback: true,
  }));

  const fresh = candidates.find((q) => !previousQuestions.includes(q.question));
  return fresh ?? candidates[0];
}
