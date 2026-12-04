export type TargetRole =
  | "Software Developer"
  | "Data Analyst"
  | "ML Engineer"
  | "Web Developer"
  | "Cybersecurity Analyst";

export type SkillLevel = "none" | "learning" | "can_use" | "strong";

export type JourneyStage = "Learn" | "Build" | "Prove" | "Apply";

export type NavTab =
  | "dashboard"
  | "skills"
  | "roadmap"
  | "role-fit"
  | "resume"
  | "interview"
  | "college";

export type SkillImportance = "Core" | "Important" | "Helpful";

export interface SkillMeta {
  id: string;
  name: string;
  category: string;
  description: string;
  keywords: string[];
}

export interface RoleSkillRequirement {
  skillId: string;
  importance: SkillImportance;
  weight: number;
}

export interface RoleDefinition {
  role: TargetRole;
  summary: string;
  focusAreas: string[];
  skills: RoleSkillRequirement[];
}

export interface StudentProfile {
  name: string;
  year: 1 | 2 | 3 | 4;
  branch: string;
  interests: string;
  targetRole: TargetRole | "";
  onboardingComplete: boolean;
}

export interface SkillGapItem {
  skillId: string;
  name: string;
  category: string;
  description: string;
  importance: SkillImportance;
  weight: number;
  currentLevel: SkillLevel;
  gapScore: number;
}

export interface RoleFitResult {
  role: TargetRole;
  summary: string;
  matchPercent: number;
  strongOrUsableCount: number;
  totalSkills: number;
  biggestMissingSkills: string[];
}

export interface RoadmapBlock {
  blockLabel: string;
  focusSkill: string;
  whyItMatters: string;
  weeklyGoals: string[];
  projectTitle: string;
  projectDescription: string;
  resourceType: string;
}

export interface RoadmapData {
  summary: string;
  blocks: RoadmapBlock[];
  generatedAt: string;
  forRole: TargetRole;
  isFallback?: boolean;
}

export interface ResumeRewrite {
  originalOrFocus: string;
  improvedBullet: string;
  impactNote: string;
}

export interface ResumeReviewResult {
  score: number;
  strengths: string[];
  gapsAgainstRole: string[];
  rewrites: ResumeRewrite[];
  reviewedAt: string;
  forRole: TargetRole;
  isFallback?: boolean;
}

export interface InterviewQuestion {
  question: string;
  category: "Technical" | "Behavioural";
  targetSkill: string;
  difficulty: "Foundational" | "Intermediate" | "Applied";
  hint: string;
  isFallback?: boolean;
}

export interface InterviewFeedback {
  score: number;
  whatWasGood: string[];
  whatWasMissing: string[];
  sampleAnswerOutline: string[];
  isFallback?: boolean;
}

export interface InterviewAttempt {
  id: string;
  question: string;
  category: "Technical" | "Behavioural";
  targetSkill: string;
  difficulty?: "Foundational" | "Intermediate" | "Applied";
  answer: string;
  feedback: InterviewFeedback;
  createdAt: string;
}

export interface HistoryPoint {
  id: string;
  dateLabel: string;
  timestamp: string;
  readiness: number;
  skillScore: number;
  resumeScore: number;
  interviewScore: number;
  event: string;
}

export interface RoleSuggestion {
  role: TargetRole;
  fitReason: string;
  matchingInterests: string[];
}

export interface RoleSuggestionResponse {
  rationale: string;
  suggestions: RoleSuggestion[];
  isFallback?: boolean;
}

export interface NextAction {
  id: string;
  title: string;
  reason: string;
  ctaLabel: string;
  targetTab: NavTab;
  priority: "High" | "Medium";
}

export interface CareerState {
  profile: StudentProfile;
  skillLevels: Record<string, SkillLevel>;
  roadmap: RoadmapData | null;
  resumeText: string;
  resumeReview: ResumeReviewResult | null;
  interviewHistory: InterviewAttempt[];
  progressHistory: HistoryPoint[];
}
