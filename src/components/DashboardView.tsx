import { ArrowRight, Edit3, AlertCircle, CheckCircle2 } from "lucide-react";
import { JourneyTrack } from "./JourneyTrack";
import { ProgressChart } from "./ProgressChart";
import type { CareerState, JourneyStage, NavTab, NextAction, SkillGapItem } from "../types/career";

interface DashboardViewProps {
  state: CareerState;
  metrics: {
    skillScore: number;
    resumeScore: number;
    interviewScore: number;
    readiness: number;
    stage: JourneyStage;
  };
  skillGaps: SkillGapItem[];
  nextActions: NextAction[];
  onNavigate: (tab: NavTab) => void;
  onEditProfile: () => void;
}

/**
 * Primary student dashboard displaying the 4-stage Journey Track,
 * connected readiness metrics, top 3 "Do this next" actions, and progress chart.
 */
export function DashboardView({
  state,
  metrics,
  skillGaps,
  nextActions,
  onNavigate,
  onEditProfile,
}: DashboardViewProps) {
  const topGap = skillGaps.find((g) => g.gapScore > 0);
  const completedSkills = skillGaps.filter(
    (g) => g.currentLevel === "can_use" || g.currentLevel === "strong"
  ).length;

  return (
    <div className="space-y-6">
      {/* Profile Context Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
            {state.profile.name ? `${state.profile.name}'s CareerOS` : "Your CareerOS"}
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Year {state.profile.year} · {state.profile.branch} · Target:{" "}
            <span className="font-semibold text-[#0B1F3A] dark:text-white">
              {state.profile.targetRole}
            </span>
          </p>
        </div>

        <button
          type="button"
          onClick={onEditProfile}
          className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1B2E] text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[44px]"
        >
          <Edit3 className="w-4 h-4" aria-hidden="true" />
          <span>Edit profile</span>
        </button>
      </div>

      {/* Main Focal Anchor: 4-Stage Journey Track */}
      <JourneyTrack
        currentStage={metrics.stage}
        readiness={metrics.readiness}
        skillScore={metrics.skillScore}
        resumeScore={metrics.resumeScore}
        interviewScore={metrics.interviewScore}
        targetRole={state.profile.targetRole}
      />

      {/* Connected Signals Strip */}
      <section
        aria-label="Connected career metrics"
        className="grid grid-cols-1 md:grid-cols-3 gap-4"
      >
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-5 flex flex-col justify-between gap-3">
          <div>
            <h2 className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Biggest skill gap
            </h2>
            <div className="mt-1 text-base font-semibold text-[#0B1F3A] dark:text-white">
              {topGap ? topGap.name : "All role skills at Strong"}
            </div>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300 font-mono tabular-nums">
              {completedSkills}/{skillGaps.length} role skills at Can use or Strong
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("skills")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:underline self-start min-h-[44px]"
          >
            <span>Open skill analyzer</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-5 flex flex-col justify-between gap-3">
          <div>
            <h2 className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Resume alignment
            </h2>
            <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {state.resumeReview ? `${state.resumeReview.score}/100` : "Not reviewed yet"}
            </div>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              {state.resumeReview
                ? state.resumeReview.gapsAgainstRole[0] || "Reviewed against your target role."
                : "Paste a draft to unlock 15% of your readiness score."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("resume")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:underline self-start min-h-[44px]"
          >
            <span>{state.resumeReview ? "Update resume review" : "Review my resume"}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-5 flex flex-col justify-between gap-3">
          <div>
            <h2 className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Mock interview average
            </h2>
            <div className="mt-1 text-base font-semibold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {state.interviewHistory.length > 0
                ? `${metrics.interviewScore}/100 · ${state.interviewHistory.length} round${state.interviewHistory.length === 1 ? "" : "s"}`
                : "No rounds yet"}
            </div>
            <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
              {state.interviewHistory.length > 0
                ? `Last focused on ${state.interviewHistory[0].targetSkill}.`
                : "Questions adapt automatically to your weakest skills."}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("interview")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:underline self-start min-h-[44px]"
          >
            <span>Practice mock interview</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Bottom Split: Top 3 "Do this next" + Progress Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section
          aria-label="Top 3 recommended next actions"
          className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6"
        >
          <div className="pb-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">Do this next</h2>
            <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
              Top 3 actions ranked by your biggest current readiness gaps
            </p>
          </div>

          <ol className="divide-y divide-slate-100 dark:divide-slate-800">
            {nextActions.map((action, index) => (
              <li
                key={action.id}
                className="py-4 first:pt-4 last:pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono tabular-nums font-medium text-slate-600 dark:text-slate-300">
                      0{index + 1}.
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        action.priority === "High"
                          ? "text-amber-800 dark:text-amber-300"
                          : "text-teal-800 dark:text-teal-300"
                      }`}
                    >
                      {action.priority === "High" ? (
                        <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {action.priority === "High" ? "High impact gap" : "Recommended step"}
                      </span>
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                    {action.title}
                  </h3>
                  <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed max-w-xl">
                    {action.reason}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(action.targetTab)}
                  className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium bg-[#0B1F3A] dark:bg-teal-700 text-white hover:opacity-90 transition-opacity min-h-[44px]"
                >
                  <span>{action.ctaLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </section>

        <div className="lg:col-span-5">
          <ProgressChart history={state.progressHistory} />
        </div>
      </div>
    </div>
  );
}
