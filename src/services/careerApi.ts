/**
 * Client API Service Wrappers for CareerOS AI Endpoints
 *
 * Calls server-side /api/ai/* endpoints and gracefully falls back to
 * pure-function rule-based logic whenever the AI service fails or returns invalid data.
 */
import {
  buildFallbackInterviewQuestion,
  buildFallbackRoadmap,
  computeInterviewFallbackFeedback,
  computeResumeFallbackReview,
  sanitizeUserText,
  suggestRolesByInterests,
} from "../logic/careerLogic";
import type {
  InterviewFeedback,
  InterviewQuestion,
  JourneyStage,
  ResumeReviewResult,
  RoadmapData,
  RoleSuggestionResponse,
  SkillGapItem,
  StudentProfile,
  TargetRole,
} from "../types/career";

export interface ApiResult<T> {
  data: T;
  isFallback: boolean;
  errorMessage: string | null;
}

/**
 * Requests AI role suggestions from the backend based on student interests.
 */
export async function requestRoleSuggestions(
  profile: Pick<StudentProfile, "name" | "year" | "branch" | "interests">
): Promise<ApiResult<RoleSuggestionResponse>> {
  const cleanInterests = sanitizeUserText(profile.interests);
  try {
    const res = await fetch("/api/ai/suggest-roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...profile, interests: cleanInterests }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body?.suggestions) {
      return {
        data: suggestRolesByInterests(cleanInterests),
        isFallback: true,
        errorMessage:
          body?.error ||
          "Could not load AI role suggestions. Showing interest-matched suggestions instead.",
      };
    }
    return { data: { ...body, isFallback: false }, isFallback: false, errorMessage: null };
  } catch {
    return {
      data: suggestRolesByInterests(cleanInterests),
      isFallback: true,
      errorMessage:
        "Network issue reaching AI service. Showing interest-matched suggestions instead.",
    };
  }
}

/**
 * Requests a 12-week 4-week-block roadmap tailored to student profile and skill gaps.
 */
export async function requestRoadmap(params: {
  profile: StudentProfile;
  skillGaps: SkillGapItem[];
  readinessScore: number;
  stage: JourneyStage;
}): Promise<ApiResult<RoadmapData>> {
  const role = (params.profile.targetRole || "Software Developer") as TargetRole;
  try {
    const res = await fetch("/api/ai/roadmap", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !Array.isArray(body?.blocks) || body.blocks.length === 0) {
      return {
        data: buildFallbackRoadmap(params.profile, params.skillGaps),
        isFallback: true,
        errorMessage:
          body?.error ||
          "AI roadmap unavailable right now. Generated a rule-based roadmap from your skill gaps.",
      };
    }
    return {
      data: {
        summary: body.summary,
        blocks: body.blocks,
        generatedAt: new Date().toISOString(),
        forRole: role,
        isFallback: false,
      },
      isFallback: false,
      errorMessage: null,
    };
  } catch {
    return {
      data: buildFallbackRoadmap(params.profile, params.skillGaps),
      isFallback: true,
      errorMessage:
        "Network issue reaching AI service. Generated a rule-based roadmap from your skill gaps.",
    };
  }
}

/**
 * Requests structured resume evaluation against the student's target role and gaps.
 */
export async function requestResumeReview(params: {
  resumeText: string;
  targetRole: TargetRole;
  weakestSkills: string[];
  strongSkills: string[];
}): Promise<ApiResult<ResumeReviewResult>> {
  const cleanResume = sanitizeUserText(params.resumeText);
  try {
    const res = await fetch("/api/ai/resume-review", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...params, resumeText: cleanResume }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || typeof body?.score !== "number" || !Array.isArray(body?.rewrites)) {
      return {
        data: computeResumeFallbackReview(cleanResume, params.targetRole, params.weakestSkills),
        isFallback: true,
        errorMessage:
          body?.error ||
          "AI resume check unavailable. Showing keyword-based resume review instead.",
      };
    }
    return {
      data: {
        score: body.score,
        strengths: body.strengths ?? [],
        gapsAgainstRole: body.gapsAgainstRole ?? [],
        rewrites: body.rewrites ?? [],
        reviewedAt: new Date().toISOString(),
        forRole: params.targetRole,
        isFallback: false,
      },
      isFallback: false,
      errorMessage: null,
    };
  } catch {
    return {
      data: computeResumeFallbackReview(cleanResume, params.targetRole, params.weakestSkills),
      isFallback: true,
      errorMessage:
        "Network issue reaching AI service. Showing keyword-based resume review instead.",
    };
  }
}

/**
 * Requests an adaptive mock interview question targeted at the student's weakest skills.
 */
export async function requestInterviewQuestion(params: {
  targetRole: TargetRole;
  year: number;
  weakestSkills: string[];
  previousQuestions: string[];
  mode: "mixed" | "technical" | "behavioural";
}): Promise<ApiResult<InterviewQuestion>> {
  try {
    const res = await fetch("/api/ai/interview-question", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || !body?.question) {
      return {
        data: buildFallbackInterviewQuestion(
          params.targetRole,
          params.weakestSkills,
          params.previousQuestions,
          params.mode
        ),
        isFallback: true,
        errorMessage:
          body?.error ||
          "AI question generator unavailable. Loaded an adaptive question from the local bank.",
      };
    }
    const category = body.category?.toLowerCase().includes("behav") ? "Behavioural" : "Technical";
    const difficulty =
      body.difficulty === "Applied" || body.difficulty === "Intermediate"
        ? body.difficulty
        : "Foundational";

    return {
      data: {
        question: body.question,
        category,
        targetSkill: body.targetSkill || params.weakestSkills[0] || params.targetRole,
        difficulty,
        hint: body.hint || "Be specific about your reasoning and mention any edge cases.",
        isFallback: false,
      },
      isFallback: false,
      errorMessage: null,
    };
  } catch {
    return {
      data: buildFallbackInterviewQuestion(
        params.targetRole,
        params.weakestSkills,
        params.previousQuestions,
        params.mode
      ),
      isFallback: true,
      errorMessage:
        "Network issue reaching AI service. Loaded an adaptive question from the local bank.",
    };
  }
}

/**
 * Requests AI coaching feedback on a student's mock interview answer.
 */
export async function requestInterviewFeedback(params: {
  targetRole: TargetRole;
  question: string;
  category: "Technical" | "Behavioural";
  targetSkill: string;
  answer: string;
  weakestSkills: string[];
}): Promise<ApiResult<InterviewFeedback>> {
  const cleanAnswer = sanitizeUserText(params.answer);
  try {
    const res = await fetch("/api/ai/interview-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...params, answer: cleanAnswer }),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok || typeof body?.score !== "number" || !Array.isArray(body?.sampleAnswerOutline)) {
      return {
        data: computeInterviewFallbackFeedback(params.category, params.targetSkill, cleanAnswer),
        isFallback: true,
        errorMessage:
          body?.error || "AI feedback unavailable. Showing structured rubric feedback instead.",
      };
    }
    return {
      data: {
        score: body.score,
        whatWasGood: body.whatWasGood ?? [],
        whatWasMissing: body.whatWasMissing ?? [],
        sampleAnswerOutline: body.sampleAnswerOutline ?? [],
        isFallback: false,
      },
      isFallback: false,
      errorMessage: null,
    };
  } catch {
    return {
      data: computeInterviewFallbackFeedback(params.category, params.targetSkill, cleanAnswer),
      isFallback: true,
      errorMessage:
        "Network issue reaching AI service. Showing structured rubric feedback instead.",
    };
  }
}
