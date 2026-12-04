import { CheckCircle2, ArrowRight, AlertCircle } from "lucide-react";
import type { NavTab, RoleFitResult, TargetRole } from "../types/career";

interface RoleFitViewProps {
  currentRole: TargetRole | "";
  roleFits: RoleFitResult[];
  onSwitchRole: (role: TargetRole) => void;
  onNavigate: (tab: NavTab) => void;
}

/**
 * Compares the student's current shared skill ratings across all five
 * career roles and lets them switch target role directly.
 */
export function RoleFitView({ currentRole, roleFits, onSwitchRole, onNavigate }: RoleFitViewProps) {
  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6">
        <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
          Cross-role comparison
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
          Role fit explorer
        </h1>
        <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
          Your shared skill ratings are compared against all five career tracks. Many core skills
          like SQL, Git, and Python transfer across roles.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {roleFits.map((fit) => {
          const isCurrent = fit.role === currentRole;
          return (
            <article
              key={fit.role}
              className={`rounded-xl border p-6 flex flex-col justify-between gap-5 transition-colors ${
                isCurrent
                  ? "border-teal-700 dark:border-teal-400 bg-teal-50/50 dark:bg-teal-950/35"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E]"
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
                      {isCurrent ? "Current target role" : "Alternative track"} ·{" "}
                      <span className="font-mono tabular-nums">
                        {fit.strongOrUsableCount}/{fit.totalSkills} skills ready
                      </span>
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-[#0B1F3A] dark:text-white">
                      {fit.role}
                    </h2>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="text-2xl font-bold font-mono tabular-nums text-teal-800 dark:text-teal-300">
                      {fit.matchPercent}%
                    </div>
                    <div className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                      match
                    </div>
                  </div>
                </div>

                <div
                  className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                  role="progressbar"
                  aria-valuenow={fit.matchPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${fit.role} skill match ${fit.matchPercent}%`}
                >
                  <div
                    className="h-full bg-teal-700 dark:bg-teal-400 rounded-full transition-transform duration-300 origin-left"
                    style={{ width: `${fit.matchPercent}%` }}
                  />
                </div>

                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                  {fit.summary}
                </p>

                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <div className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200 mb-1">
                    Biggest missing skills
                  </div>
                  {fit.biggestMissingSkills.length > 0 ? (
                    <p className="text-xs font-medium text-amber-800 dark:text-amber-300 inline-flex items-start gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                      <span>{fit.biggestMissingSkills.join(" · ")}</span>
                    </p>
                  ) : (
                    <p className="text-xs font-medium text-teal-800 dark:text-teal-300 inline-flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>All required skills are at Strong.</span>
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                {isCurrent ? (
                  <button
                    type="button"
                    onClick={() => onNavigate("skills")}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:underline min-h-[44px]"
                  >
                    <span>Review skills for this role</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSwitchRole(fit.role)}
                    className="px-4 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-[#0B1F3A] dark:text-white hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[44px]"
                  >
                    Switch target to {fit.role}
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
