import { describe, expect, it } from "vitest";
import { ROLE_DEFINITIONS, SKILLS_CATALOG } from "../data/careerData";
import {
  buildFallbackInterviewQuestion,
  buildFallbackRoadmap,
  computeAllSkillItems,
  computeInterviewAnswerScore,
  computeInterviewAverage,
  computeInterviewFallbackFeedback,
  computeJourneyStage,
  computeNextActions,
  computePrioritySkillGaps,
  computeReadinessMetrics,
  computeReadinessScore,
  computeResumeFallbackReview,
  computeResumeScore,
  computeRoleFits,
  computeSkillFitPercentage,
  sanitizeUserText,
  suggestRolesByInterests,
} from "../logic/careerLogic";
import type { CareerState, SkillLevel, TargetRole } from "../types/career";

describe("careerLogic — Skill Fit & Gap Ordering", () => {
  it("returns 0% fit when no skills are rated", () => {
    expect(computeSkillFitPercentage("Software Developer", {})).toBe(0);
    expect(computeSkillFitPercentage("Data Analyst", undefined)).toBe(0);
  });

  it("returns 100% fit when every required skill for a role is Strong", () => {
    const allStrong: Record<string, SkillLevel> = {};
    for (const req of ROLE_DEFINITIONS["Web Developer"].skills) {
      allStrong[req.skillId] = "strong";
    }
    expect(computeSkillFitPercentage("Web Developer", allStrong)).toBe(100);
  });

  it("calculates weighted partial skill fit accurately", () => {
    // Give every skill "can_use" (numeric 2 out of 3 => 67%)
    const allCanUse: Record<string, SkillLevel> = {};
    for (const req of ROLE_DEFINITIONS["Data Analyst"].skills) {
      allCanUse[req.skillId] = "can_use";
    }
    expect(computeSkillFitPercentage("Data Analyst", allCanUse)).toBe(67);
  });

  it("orders priority skill gaps by biggest impact first and excludes Can use or Strong", () => {
    const levels: Record<string, SkillLevel> = {
      dsa: "strong", // Core (weight 3) -> excluded
      oop_clean_code: "can_use", // Core (weight 3) -> excluded
      sql_db: "none", // Core (weight 3, gapScore = 9) -> should be 1st
      rest_apis: "learning", // Important (weight 2, gapScore = 4) -> after none Important
      git: "none", // Important (weight 2, gapScore = 6) -> 2nd
      testing_debug: "strong", // excluded
      linux_cli: "none", // Helpful (weight 1, gapScore = 3) -> 4th
      system_design: "learning", // Helpful (weight 1, gapScore = 2) -> 5th
    };

    const gaps = computePrioritySkillGaps("Software Developer", levels);

    expect(gaps.some((g) => g.skillId === "dsa")).toBe(false);
    expect(gaps.some((g) => g.skillId === "oop_clean_code")).toBe(false);
    expect(gaps.some((g) => g.skillId === "testing_debug")).toBe(false);
    expect(gaps.map((g) => g.skillId)).toEqual([
      "sql_db",
      "git",
      "rest_apis",
      "linux_cli",
      "system_design",
    ]);
    for (let i = 1; i < gaps.length; i += 1) {
      expect(gaps[i - 1].gapScore).toBeGreaterThanOrEqual(gaps[i].gapScore);
    }
  });

  it("keeps all skills ordered by impact in computeAllSkillItems for UI display", () => {
    const items = computeAllSkillItems("ML Engineer", { python: "strong" });
    expect(items.length).toBe(ROLE_DEFINITIONS["ML Engineer"].skills.length);
    expect(items[items.length - 1].skillId).toBe("python");
    expect(items[items.length - 1].gapScore).toBe(0);
  });

  it("ranks all 5 roles by match percentage in computeRoleFits", () => {
    const fits = computeRoleFits({
      html_css: "strong",
      js_ts: "strong",
      react_ui: "strong",
    });
    expect(fits).toHaveLength(5);
    expect(fits[0].role).toBe("Web Developer");
    expect(fits[0].matchPercent).toBeGreaterThan(fits[4].matchPercent);
    expect(fits[0].biggestMissingSkills.length).toBeGreaterThan(0);
  });
});

describe("careerLogic — Resume Scoring", () => {
  it("returns 0 for empty or whitespace-only resume text", () => {
    expect(computeResumeScore("", "Software Developer")).toBe(0);
    expect(computeResumeScore("   \n\t  ", "Software Developer")).toBe(0);
  });

  it("returns a very low score for very short text", () => {
    expect(computeResumeScore("Student resume", "Software Developer")).toBeLessThanOrEqual(15);
  });

  it("scores high when resume includes every role keyword, numbers, and action verbs", () => {
    const roleSkills = ROLE_DEFINITIONS["Software Developer"].skills;
    const allKeywords = roleSkills.map((r) => SKILLS_CATALOG[r.skillId].keywords[0]).join(" ");
    const richResume = `
      B.Tech Computer Science Student
      Built and designed scalable systems using ${allKeywords}.
      Implemented REST endpoints and automated unit tests, reducing query latency by 45% across 1200 users.
      Led a team of 4 students to deliver 30+ commits and 18 integration tests in production coursework.
    `;
    const score = computeResumeScore(richResume, "Software Developer");
    expect(score).toBeGreaterThanOrEqual(90);
  });

  it("penalises resume text with no numbers or action verbs and flags both gaps", () => {
    const passiveResume =
      "Coursework in sql database git linux python and object-oriented programming for college semester project work with classmates.";
    const withMetrics =
      "Built sql database system using git, linux, and object-oriented design. Improved query speed by 40% across 200 students.";

    const passiveReview = computeResumeFallbackReview(passiveResume, "Software Developer");
    const metricScore = computeResumeScore(withMetrics, "Software Developer");

    expect(passiveReview.score).toBeLessThan(metricScore);
    expect(passiveReview.gapsAgainstRole.some((g) => /measurable impact/i.test(g))).toBe(true);
    expect(passiveReview.gapsAgainstRole.some((g) => /action verbs/i.test(g))).toBe(true);
  });
});

describe("careerLogic — Interview Scoring & Averages", () => {
  it("returns 0 for empty interview answer", () => {
    expect(computeInterviewAnswerScore("", ["sql", "index"])).toBe(0);
    expect(computeInterviewAnswerScore("   ", ["sql"])).toBe(0);
  });

  it("returns a low score for a very short answer", () => {
    expect(computeInterviewAnswerScore("Use an index", ["index"])).toBeLessThanOrEqual(20);
  });

  it("returns a high score for a long structured answer containing expected keywords", () => {
    const strongAnswer =
      "First, I would inspect the slow SQL query plan because missing indexes often cause full table scans. " +
      "In a college booking project I built, adding a composite index and wrapping inserts in a database transaction " +
      "prevented double-booking edge cases. Then I tested concurrent requests with 50 simulated users and measured a clear latency drop.";
    const score = computeInterviewAnswerScore(strongAnswer, ["sql", "index", "transaction"]);
    expect(score).toBeGreaterThanOrEqual(80);
  });

  it("handles empty and populated interview histories in computeInterviewAverage", () => {
    expect(computeInterviewAverage([])).toBe(0);
    expect(computeInterviewAverage(null)).toBe(0);

    const avg = computeInterviewAverage([
      {
        id: "1",
        question: "Q1",
        category: "Technical",
        targetSkill: "SQL",
        answer: "A1",
        feedback: { score: 60, whatWasGood: [], whatWasMissing: [], sampleAnswerOutline: [] },
        createdAt: "",
      },
      {
        id: "2",
        question: "Q2",
        category: "Behavioural",
        targetSkill: "Teamwork",
        answer: "A2",
        feedback: { score: 81, whatWasGood: [], whatWasMissing: [], sampleAnswerOutline: [] },
        createdAt: "",
      },
    ]);
    expect(avg).toBe(71);
  });

  it("produces safe structured feedback for empty answer", () => {
    const fb = computeInterviewFallbackFeedback("Technical", "SQL", "");
    expect(fb.score).toBe(0);
    expect(fb.whatWasMissing.length).toBeGreaterThan(0);
    expect(fb.isFallback).toBe(true);
  });
});

describe("careerLogic — Readiness Formula & Journey Stage Thresholds", () => {
  it("matches the exact 70% skills + 15% resume + 15% interview formula", () => {
    // 80 * 0.7 (56) + 60 * 0.15 (9) + 100 * 0.15 (15) = 80
    expect(computeReadinessScore(80, 60, 100)).toBe(80);
    // 50 * 0.7 (35) + 40 * 0.15 (6) + 20 * 0.15 (3) = 44
    expect(computeReadinessScore(50, 40, 20)).toBe(44);
  });

  it("keeps readiness clamped strictly between 0 and 100 for extreme or NaN inputs", () => {
    expect(computeReadinessScore(-50, -10, -5)).toBe(0);
    expect(computeReadinessScore(150, 200, 300)).toBe(100);
    expect(computeReadinessScore(Number.NaN, Number.POSITIVE_INFINITY, -10)).toBe(0);
  });

  it("transitions journey stages accurately at every threshold", () => {
    expect(computeJourneyStage(0)).toBe("Learn");
    expect(computeJourneyStage(31)).toBe("Learn");
    expect(computeJourneyStage(32)).toBe("Build");
    expect(computeJourneyStage(57)).toBe("Build");
    expect(computeJourneyStage(58)).toBe("Prove");
    expect(computeJourneyStage(79)).toBe("Prove");
    expect(computeJourneyStage(80)).toBe("Apply");
    expect(computeJourneyStage(100)).toBe("Apply");
  });

  it("holds stage at Prove if readiness >= 80 but resume or interview has not been attempted", () => {
    expect(computeJourneyStage(85, 100, 0)).toBe("Prove");
    expect(computeJourneyStage(85, 0, 100)).toBe("Prove");
    expect(computeJourneyStage(85, 70, 70)).toBe("Apply");
  });
});

describe("careerLogic — Edge Cases, Safety & Connected Actions", () => {
  it("never throws on invalid or missing inputs across all pure functions", () => {
    expect(() => computeSkillFitPercentage(undefined, undefined)).not.toThrow();
    expect(() => computeAllSkillItems("Unknown Role" as TargetRole, null)).not.toThrow();
    expect(() => computePrioritySkillGaps(null, null)).not.toThrow();
    expect(() => computeRoleFits(undefined)).not.toThrow();
    expect(() => computeResumeScore(undefined, null)).not.toThrow();
    expect(() => computeResumeFallbackReview(null, "InvalidRole")).not.toThrow();
    expect(() => computeInterviewAnswerScore(null, undefined as unknown as string[])).not.toThrow();
    expect(() => computeReadinessMetrics(undefined)).not.toThrow();
    expect(() => computeNextActions(null)).not.toThrow();
    expect(() => suggestRolesByInterests(null)).not.toThrow();
  });

  it("sanitises ASCII control characters from user text safely", () => {
    expect(sanitizeUserText("  Hello\u0000\u0007 World\nLine 2  ")).toBe("Hello World\nLine 2");
    expect(sanitizeUserText(null)).toBe("");
  });

  it("computes top 3 next actions and role-based fallback roadmap/interview outputs", () => {
    const sampleState: CareerState = {
      profile: {
        name: "Riya",
        year: 2,
        branch: "CSE",
        interests: "web interfaces and react design",
        targetRole: "Web Developer",
        onboardingComplete: true,
      },
      skillLevels: { html_css: "strong", js_ts: "learning" },
      roadmap: null,
      resumeText: "",
      resumeReview: null,
      interviewHistory: [],
      progressHistory: [],
    };

    const actions = computeNextActions(sampleState);
    expect(actions).toHaveLength(3);
    expect(actions[0].priority).toBe("High");

    const roles = suggestRolesByInterests(sampleState.profile.interests);
    expect(roles.suggestions[0].role).toBe("Web Developer");

    const gaps = computePrioritySkillGaps("Web Developer", sampleState.skillLevels);
    const roadmap = buildFallbackRoadmap(sampleState.profile, gaps);
    expect(roadmap.blocks).toHaveLength(3);

    const question = buildFallbackInterviewQuestion(
      "Web Developer",
      ["React & State Architecture"],
      [],
      "mixed"
    );
    expect(question.question.length).toBeGreaterThan(10);
  });
});
