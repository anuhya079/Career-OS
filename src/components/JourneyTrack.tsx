import { Check, Compass, Hammer, ShieldCheck, Send } from "lucide-react";
import type { JourneyStage } from "../types/career";

interface JourneyTrackProps {
  currentStage: JourneyStage;
  readiness: number;
  skillScore: number;
  resumeScore: number;
  interviewScore: number;
  targetRole: string;
}

const STAGES: Array<{
  id: JourneyStage;
  title: string;
  threshold: string;
  summary: string;
  icon: typeof Compass;
}> = [
  {
    id: "Learn",
    title: "Learn",
    threshold: "0–31%",
    summary: "Build core fundamentals for your chosen career track.",
    icon: Compass,
  },
  {
    id: "Build",
    title: "Build",
    threshold: "32–57%",
    summary: "Close priority skill gaps through concrete portfolio projects.",
    icon: Hammer,
  },
  {
    id: "Prove",
    title: "Prove",
    threshold: "58–79%",
    summary: "Validate readiness with resume reviews and mock interviews.",
    icon: ShieldCheck,
  },
  {
    id: "Apply",
    title: "Apply",
    threshold: "80–100%",
    summary: "Consistent skills, reviewed resume, and strong interview poise.",
    icon: Send,
  },
];

export function JourneyTrack({
  currentStage,
  readiness,
  skillScore,
  resumeScore,
  interviewScore,
  targetRole,
}: JourneyTrackProps) {
  const activeIndex = STAGES.findIndex((s) => s.id === currentStage);

  return (
    <section
      aria-label="Career journey track and readiness score"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 sm:p-7"
    >
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 pb-6 border-b border-slate-200/80 dark:border-slate-800">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-teal-700 dark:text-teal-400">
            Journey track · {targetRole || "Select a role"}
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
            Stage {activeIndex + 1} of 4: {currentStage}
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl">
            Every skill update, resume review, and mock interview score recalculates your placement readiness in one connected loop.
          </p>
        </div>

        <div className="flex items-baseline gap-6 shrink-0">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Overall readiness</div>
            <div className="text-4xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {readiness}
              <span className="text-lg font-medium text-slate-400 dark:text-slate-500">/100</span>
            </div>
          </div>
          <div className="hidden sm:block h-10 w-px bg-slate-200 dark:bg-slate-800" aria-hidden="true" />
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 font-mono tabular-nums">
            <div>Skills (70%): {skillScore}%</div>
            <div>Resume (15%): {resumeScore}%</div>
            <div>Interview (15%): {interviewScore}%</div>
          </div>
        </div>
      </div>

      {/* Visual 4-Stage Stepper */}
      <div className="pt-6">
        <div className="relative">
          {/* Desktop connector bar */}
          <div
            className="hidden md:block absolute top-5 left-8 right-8 h-1 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full bg-teal-600 dark:bg-teal-500 transition-transform duration-300 origin-left"
              style={{
                transform: `scaleX(${activeIndex / (STAGES.length - 1)})`,
              }}
            />
          </div>

          <ol className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 relative">
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isCompleted = idx < activeIndex;
              const isCurrent = idx === activeIndex;

              return (
                <li
                  key={stage.id}
                  aria-current={isCurrent ? "step" : undefined}
                  className={`relative rounded-lg p-4 transition-colors ${
                    isCurrent
                      ? "bg-teal-50/80 dark:bg-teal-950/40 ring-1 ring-teal-600 dark:ring-teal-500"
                      : isCompleted
                      ? "bg-slate-50 dark:bg-slate-900/60"
                      : "bg-slate-50/50 dark:bg-slate-900/30 opacity-85"
                  }`}
                >
                  <div className="flex items-center gap-3 mb-2.5">
                    <span
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        isCurrent
                          ? "bg-teal-600 text-white"
                          : isCompleted
                          ? "bg-teal-700/15 text-teal-700 dark:bg-teal-500/20 dark:text-teal-300"
                          : "bg-slate-200/80 text-slate-600 dark:bg-slate-800 dark:text-slate-400"
                      }`}
                    >
                      {isCompleted ? <Check className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-semibold text-sm text-[#0B1F3A] dark:text-white">
                          {idx + 1}. {stage.title}
                        </span>
                      </div>
                      <div className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {isCurrent ? "Current stage" : isCompleted ? "Completed" : stage.threshold}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {stage.summary}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>

        {/* Mobile formula breakdown */}
        <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800/80 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-400 sm:hidden font-mono tabular-nums">
          <span>Skills 70%: {skillScore}%</span>
          <span aria-hidden="true">·</span>
          <span>Resume 15%: {resumeScore}%</span>
          <span aria-hidden="true">·</span>
          <span>Interview 15%: {interviewScore}%</span>
        </div>
      </div>
    </section>
  );
}
