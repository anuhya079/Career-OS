import { useState } from "react";
import { AlertTriangle, BookOpen, Hammer, Loader2, RefreshCw } from "lucide-react";
import { requestRoadmap } from "../services/careerApi";
import type { JourneyStage, RoadmapData, SkillGapItem, StudentProfile } from "../types/career";

interface RoadmapViewProps {
  profile: StudentProfile;
  skillGaps: SkillGapItem[];
  readinessScore: number;
  stage: JourneyStage;
  roadmap: RoadmapData | null;
  onSaveRoadmap: (roadmap: RoadmapData) => void;
}

export function RoadmapView({
  profile,
  skillGaps,
  readinessScore,
  stage,
  roadmap,
  onSaveRoadmap,
}: RoadmapViewProps) {
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  const topGaps = skillGaps.filter((g) => g.gapScore > 0).slice(0, 3);

  async function handleGenerate() {
    setLoading(true);
    setErrorBanner(null);

    const res = await requestRoadmap({
      profile,
      skillGaps,
      readinessScore,
      stage,
    });

    setLoading(false);
    onSaveRoadmap(res.data);
    if (res.errorMessage) {
      setErrorBanner(res.errorMessage);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            Year {profile.year} · {profile.targetRole} · Stage: {stage}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
            12-week AI roadmap
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Generated in three 4-week blocks from your current skill gaps:{" "}
            <span className="font-medium text-[#0B1F3A] dark:text-white">
              {topGaps.length > 0
                ? topGaps.map((g) => g.name).join(", ")
                : "polishing portfolio depth"}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => void handleGenerate()}
          disabled={loading}
          className="shrink-0 whitespace-nowrap inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-teal-600 hover:bg-teal-700 disabled:opacity-60 text-white transition-colors min-h-[42px]"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Generating roadmap...</span>
            </>
          ) : roadmap ? (
            <>
              <RefreshCw className="w-4 h-4" />
              <span>Regenerate my roadmap</span>
            </>
          ) : (
            <span>Generate my roadmap</span>
          )}
        </button>
      </div>

      {errorBanner && (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 px-4 py-3 text-sm text-amber-900 dark:text-amber-200 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-600 dark:text-amber-400" />
          <span>{errorBanner}</span>
        </div>
      )}

      {loading && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4" aria-busy="true" aria-label="Generating roadmap blocks">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-4 animate-pulse"
            >
              <div className="h-4 w-24 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-6 w-48 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="space-y-2 pt-2">
                <div className="h-3 w-full bg-slate-100 dark:bg-slate-800/70 rounded" />
                <div className="h-3 w-5/6 bg-slate-100 dark:bg-slate-800/70 rounded" />
                <div className="h-3 w-4/6 bg-slate-100 dark:bg-slate-800/70 rounded" />
              </div>
              <div className="h-24 w-full bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
            </div>
          ))}
        </div>
      )}

      {!loading && !roadmap && (
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-8 text-center space-y-3">
          <h2 className="text-lg font-semibold text-[#0B1F3A] dark:text-white">
            No roadmap generated yet
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-lg mx-auto">
            Click &ldquo;Generate my roadmap&rdquo; to turn your highest-weight skill gaps into three focused 4-week study and project blocks.
          </p>
        </div>
      )}

      {!loading && roadmap && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-5 py-4 text-sm text-slate-700 dark:text-slate-200 flex flex-wrap items-center justify-between gap-2">
            <span>{roadmap.summary}</span>
            <span className="text-xs font-mono text-slate-500 dark:text-slate-400">
              {roadmap.isFallback ? "Rule-based fallback" : "Personalised with Gemini"}
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
            {roadmap.blocks.map((block, idx) => (
              <article
                key={`${block.blockLabel}-${idx}`}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div>
                    <div className="text-xs font-mono font-medium text-teal-700 dark:text-teal-400">
                      {block.blockLabel}
                    </div>
                    <h2 className="mt-1 text-lg font-bold text-[#0B1F3A] dark:text-white">
                      {block.focusSkill}
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {block.whyItMatters}
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-xs font-semibold text-[#0B1F3A] dark:text-slate-200">
                      Weekly milestones
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                      {block.weeklyGoals.map((goal, gIdx) => (
                        <li key={gIdx} className="leading-relaxed">
                          {goal}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-3.5 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] dark:text-white">
                      <Hammer className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
                      <span>Build project: {block.projectTitle}</span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                      {block.projectDescription}
                    </p>
                  </div>

                  <div className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-400">
                    <BookOpen className="w-3.5 h-3.5 mt-0.5 text-slate-500 shrink-0" />
                    <span>
                      <strong className="font-medium text-slate-700 dark:text-slate-200">
                        Free resource type:
                      </strong>{" "}
                      {block.resourceType}
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
