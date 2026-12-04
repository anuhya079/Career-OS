import { AlertTriangle, ArrowRight, CheckCircle2, MinusCircle } from "lucide-react";
import { SKILL_LEVEL_LABELS } from "../data/careerData";
import type { NavTab, SkillGapItem, SkillLevel, TargetRole } from "../types/career";

interface SkillsViewProps {
  targetRole: TargetRole | "";
  skillScore: number;
  skillGaps: SkillGapItem[];
  onRateSkill: (skillId: string, level: SkillLevel, skillName: string) => void;
  onNavigate: (tab: NavTab) => void;
}

const LEVELS: SkillLevel[] = ["none", "learning", "can_use", "strong"];

function getGapStatus(gap: SkillGapItem): {
  label: string;
  toneClass: string;
  icon: "alert" | "progress" | "ok";
} {
  if (gap.gapScore >= 6) {
    return {
      label: "Priority gap",
      toneClass: "text-amber-800 dark:text-amber-300",
      icon: "alert",
    };
  }
  if (gap.gapScore >= 3) {
    return {
      label: "Needs practice",
      toneClass: "text-amber-800 dark:text-amber-300",
      icon: "progress",
    };
  }
  if (gap.gapScore > 0) {
    return {
      label: "Nearly ready",
      toneClass: "text-slate-700 dark:text-slate-300",
      icon: "progress",
    };
  }
  return {
    label: "Target met",
    toneClass: "text-teal-800 dark:text-teal-300",
    icon: "ok",
  };
}

/**
 * Interactive skill gap analyzer where students rate each required role skill
 * and immediately see impact-ordered gaps and updated readiness percentages.
 */
export function SkillsView({
  targetRole,
  skillScore,
  skillGaps,
  onRateSkill,
  onNavigate,
}: SkillsViewProps) {
  const priorityCount = skillGaps.filter((g) => g.gapScore >= 4).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
            Skill gap analyzer · Ordered by importance and current gap
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
            {targetRole ? `${targetRole} skill matrix` : "Skill matrix"}
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
            Rate each skill honestly. Any change updates your readiness score, 12-week roadmap
            priorities, resume focus, and mock interview questions.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div aria-live="polite">
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Skill readiness
            </div>
            <div
              data-testid="skill-score-value"
              className="text-3xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white"
            >
              {skillScore}%
            </div>
            <div className="text-xs font-medium text-amber-800 dark:text-amber-300 font-mono tabular-nums">
              {priorityCount} priority gap{priorityCount === 1 ? "" : "s"}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors whitespace-nowrap min-h-[44px]"
          >
            <span>Build roadmap from gaps</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <section
        aria-label="Role skills ordered by gap"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] divide-y divide-slate-200/80 dark:divide-slate-800"
      >
        {skillGaps.map((skill, index) => {
          const status = getGapStatus(skill);
          return (
            <div
              key={skill.skillId}
              className="p-5 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                  <span className="font-mono tabular-nums text-slate-600 dark:text-slate-300">
                    {String(index + 1).padStart(2, "0")}.
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-200">
                    {skill.importance} · {skill.category}
                  </span>
                  <span aria-hidden="true" className="text-slate-400 dark:text-slate-500">
                    ·
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${status.toneClass}`}
                  >
                    {status.icon === "alert" ? (
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : status.icon === "ok" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <MinusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{status.label}</span>
                  </span>
                </div>

                <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
                  {skill.name}
                </h2>
                <p className="text-xs text-slate-700 dark:text-slate-300 max-w-2xl">
                  {skill.description}
                </p>
              </div>

              <div
                role="radiogroup"
                aria-label={`Rate your proficiency in ${skill.name}`}
                className="inline-grid grid-cols-2 sm:grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 shrink-0 w-full sm:w-auto"
              >
                {LEVELS.map((lvl) => {
                  const isActive = skill.currentLevel === lvl;
                  return (
                    <button
                      key={lvl}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => onRateSkill(skill.skillId, lvl, skill.name)}
                      className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap min-h-[44px] ${
                        isActive
                          ? lvl === "none"
                            ? "bg-amber-700 text-white shadow-xs"
                            : lvl === "learning"
                              ? "bg-[#0B1F3A] dark:bg-slate-700 text-white shadow-xs"
                              : "bg-teal-700 text-white shadow-xs"
                          : "text-slate-700 dark:text-slate-200 hover:text-[#0B1F3A] dark:hover:text-white"
                      }`}
                    >
                      {SKILL_LEVEL_LABELS[lvl]}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
