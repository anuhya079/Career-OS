import { AlertTriangle, ArrowRight, CheckCircle2, MinusCircle } from "lucide-react";
import { SKILL_LEVEL_LABELS } from "../data/rolesAndSkills";
import type { NavTab, SkillGapItem, SkillLevel, TargetRole } from "../types/career";

interface SkillsViewProps {
  targetRole: TargetRole | "";
  skillScore: number;
  skillGaps: SkillGapItem[];
  onRateSkill: (skillId: string, level: SkillLevel, skillName: string) => void;
  onNavigate: (tab: NavTab) => void;
}

const LEVELS: SkillLevel[] = ["none", "learning", "can_use", "strong"];

function getGapStatus(gap: SkillGapItem): { label: string; toneClass: string; icon: "alert" | "progress" | "ok" } {
  if (gap.gapScore >= 6) {
    return {
      label: "Priority gap",
      toneClass: "text-amber-700 dark:text-amber-400",
      icon: "alert",
    };
  }
  if (gap.gapScore >= 3) {
    return {
      label: "Needs practice",
      toneClass: "text-amber-600 dark:text-amber-300",
      icon: "progress",
    };
  }
  if (gap.gapScore > 0) {
    return {
      label: "Nearly ready",
      toneClass: "text-slate-600 dark:text-slate-300",
      icon: "progress",
    };
  }
  return {
    label: "Target met",
    toneClass: "text-teal-700 dark:text-teal-400",
    icon: "ok",
  };
}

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
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            Skill gap analyzer · Ordered by importance and current gap
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
            {targetRole ? `${targetRole} skill matrix` : "Skill matrix"}
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Rate each skill honestly. Any change updates your readiness score, 12-week roadmap priorities, resume focus, and mock interview questions.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Skill readiness</div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {skillScore}%
            </div>
            <div className="text-xs text-amber-700 dark:text-amber-400 font-mono tabular-nums">
              {priorityCount} priority gap{priorityCount === 1 ? "" : "s"}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onNavigate("roadmap")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap min-h-[42px]"
          >
            <span>Build roadmap from gaps</span>
            <ArrowRight className="w-4 h-4" />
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
                  <span className="font-mono tabular-nums text-slate-400 dark:text-slate-500">
                    {String(index + 1).padStart(2, "0")}.
                  </span>
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {skill.importance} · {skill.category}
                  </span>
                  <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                    ·
                  </span>
                  <span className={`inline-flex items-center gap-1 font-medium ${status.toneClass}`}>
                    {status.icon === "alert" ? (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    ) : status.icon === "ok" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <MinusCircle className="w-3.5 h-3.5" />
                    )}
                    <span>{status.label}</span>
                  </span>
                </div>

                <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
                  {skill.name}
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400 max-w-2xl">
                  {skill.description}
                </p>
              </div>

              <div
                role="radiogroup"
                aria-label={`Rate your proficiency in ${skill.name}`}
                className="inline-grid grid-cols-4 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-900 shrink-0 w-full sm:w-auto"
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
                      className={`px-3 py-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap min-h-[38px] ${
                        isActive
                          ? lvl === "none"
                            ? "bg-amber-600 text-white shadow-xs"
                            : lvl === "learning"
                            ? "bg-[#0B1F3A] dark:bg-slate-700 text-white shadow-xs"
                            : "bg-teal-600 text-white shadow-xs"
                          : "text-slate-600 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white"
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
