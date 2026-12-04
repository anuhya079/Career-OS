/**
 * Unified Student State Hook (useCareerStore)
 *
 * Manages localStorage persistence for the active student profile and derives
 * readiness metrics, skill gaps, role fits, and next actions using pure functions
 * from src/logic/careerLogic.ts.
 */
import { useCallback, useEffect, useMemo, useState } from "react";
import { DEMO_STUDENT_STATE, INITIAL_EMPTY_STATE } from "../data/careerData";
import {
  computeAllSkillItems,
  computeInterviewAverage,
  computeNextActions,
  computePrioritySkillGaps,
  computeReadinessMetrics,
  computeRoleFits,
  sanitizeUserText,
} from "../logic/careerLogic";
import type {
  CareerState,
  HistoryPoint,
  InterviewAttempt,
  ResumeReviewResult,
  RoadmapData,
  SkillLevel,
  StudentProfile,
  TargetRole,
} from "../types/career";

const STORAGE_KEY = "careeros_student_state_v1";

function formatShortDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  } catch {
    return "Today";
  }
}

function loadInitialState(): CareerState {
  if (typeof window === "undefined") return INITIAL_EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<CareerState>;
    if (!parsed || !parsed.profile) return INITIAL_EMPTY_STATE;
    return {
      ...INITIAL_EMPTY_STATE,
      ...parsed,
      profile: {
        ...INITIAL_EMPTY_STATE.profile,
        ...parsed.profile,
      },
      skillLevels: parsed.skillLevels ?? {},
      interviewHistory: Array.isArray(parsed.interviewHistory) ? parsed.interviewHistory : [],
      progressHistory: Array.isArray(parsed.progressHistory) ? parsed.progressHistory : [],
    };
  } catch {
    return INITIAL_EMPTY_STATE;
  }
}

function appendHistorySnapshot(
  prevState: CareerState,
  nextState: CareerState,
  eventLabel: string
): HistoryPoint[] {
  const metrics = computeReadinessMetrics(nextState);
  const nowIso = new Date().toISOString();
  const prevLast = prevState.progressHistory[prevState.progressHistory.length - 1];

  if (
    prevLast &&
    prevLast.readiness === metrics.readiness &&
    prevLast.skillScore === metrics.skillScore &&
    prevLast.resumeScore === metrics.resumeScore &&
    prevLast.interviewScore === metrics.interviewScore &&
    prevLast.event === eventLabel
  ) {
    return prevState.progressHistory;
  }

  const point: HistoryPoint = {
    id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    dateLabel: formatShortDate(nowIso),
    timestamp: nowIso,
    readiness: metrics.readiness,
    skillScore: metrics.skillScore,
    resumeScore: metrics.resumeScore,
    interviewScore: metrics.interviewScore,
    event: eventLabel,
  };

  return [...prevState.progressHistory, point].slice(-20);
}

/**
 * Provides the unified CareerOS student state and state-mutation handlers.
 */
export function useCareerStore() {
  const [state, setState] = useState<CareerState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors cleanly
    }
  }, [state]);

  const metrics = useMemo(() => computeReadinessMetrics(state), [state]);
  const skillGaps = useMemo(
    () => computeAllSkillItems(state.profile.targetRole, state.skillLevels),
    [state.profile.targetRole, state.skillLevels]
  );
  const priorityGaps = useMemo(
    () => computePrioritySkillGaps(state.profile.targetRole, state.skillLevels),
    [state.profile.targetRole, state.skillLevels]
  );
  const roleFits = useMemo(() => computeRoleFits(state.skillLevels), [state.skillLevels]);
  const nextActions = useMemo(() => computeNextActions(state), [state]);
  const interviewAverage = useMemo(
    () => computeInterviewAverage(state.interviewHistory),
    [state.interviewHistory]
  );

  const weakestSkills = useMemo(() => priorityGaps.slice(0, 4).map((g) => g.name), [priorityGaps]);

  const strongSkills = useMemo(
    () =>
      skillGaps
        .filter((g) => g.currentLevel === "strong" || g.currentLevel === "can_use")
        .map((g) => g.name),
    [skillGaps]
  );

  const updateProfile = useCallback((patch: Partial<StudentProfile>, eventLabel?: string) => {
    setState((prev) => {
      const sanitizedPatch: Partial<StudentProfile> = {
        ...patch,
        ...(patch.name !== undefined ? { name: sanitizeUserText(patch.name) } : {}),
        ...(patch.interests !== undefined ? { interests: sanitizeUserText(patch.interests) } : {}),
      };
      const nextProfile: StudentProfile = {
        ...prev.profile,
        ...sanitizedPatch,
      };
      const roleChanged =
        sanitizedPatch.targetRole !== undefined &&
        sanitizedPatch.targetRole !== prev.profile.targetRole;
      const nextState: CareerState = {
        ...prev,
        profile: nextProfile,
        roadmap: roleChanged ? null : prev.roadmap,
      };
      const label =
        eventLabel ??
        (roleChanged && nextProfile.targetRole
          ? `Set target role to ${nextProfile.targetRole}`
          : "Updated student profile");
      return {
        ...nextState,
        progressHistory: nextProfile.targetRole
          ? appendHistorySnapshot(prev, nextState, label)
          : prev.progressHistory,
      };
    });
  }, []);

  const setTargetRole = useCallback(
    (role: TargetRole) => {
      updateProfile({ targetRole: role, onboardingComplete: true }, `Target role set to ${role}`);
    },
    [updateProfile]
  );

  const setSkillLevel = useCallback((skillId: string, level: SkillLevel, skillName?: string) => {
    setState((prev) => {
      const nextState: CareerState = {
        ...prev,
        skillLevels: {
          ...prev.skillLevels,
          [skillId]: level,
        },
      };
      const label = skillName ? `Updated ${skillName}` : "Updated skill rating";
      return {
        ...nextState,
        progressHistory: prev.profile.targetRole
          ? appendHistorySnapshot(prev, nextState, label)
          : prev.progressHistory,
      };
    });
  }, []);

  const setRoadmap = useCallback((roadmap: RoadmapData) => {
    setState((prev) => ({
      ...prev,
      roadmap,
    }));
  }, []);

  const saveResumeText = useCallback((resumeText: string) => {
    setState((prev) => ({
      ...prev,
      resumeText,
    }));
  }, []);

  const saveResumeReview = useCallback((resumeText: string, review: ResumeReviewResult) => {
    const cleanText = sanitizeUserText(resumeText);
    setState((prev) => {
      const nextState: CareerState = {
        ...prev,
        resumeText: cleanText,
        resumeReview: review,
      };
      return {
        ...nextState,
        progressHistory: appendHistorySnapshot(
          prev,
          nextState,
          `Resume reviewed (${review.score}/100)`
        ),
      };
    });
  }, []);

  const addInterviewAttempt = useCallback((attempt: InterviewAttempt) => {
    setState((prev) => {
      const nextState: CareerState = {
        ...prev,
        interviewHistory: [attempt, ...prev.interviewHistory].slice(0, 25),
      };
      return {
        ...nextState,
        progressHistory: appendHistorySnapshot(
          prev,
          nextState,
          `Mock interview (${attempt.feedback.score}/100)`
        ),
      };
    });
  }, []);

  const loadDemoStudent = useCallback(() => {
    setState(DEMO_STUDENT_STATE);
  }, []);

  const resetAllData = useCallback(() => {
    setState(INITIAL_EMPTY_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    state,
    metrics,
    skillGaps,
    roleFits,
    nextActions,
    interviewAverage,
    weakestSkills,
    strongSkills,
    updateProfile,
    setTargetRole,
    setSkillLevel,
    setRoadmap,
    saveResumeText,
    saveResumeReview,
    addInterviewAttempt,
    loadDemoStudent,
    resetAllData,
  };
}
