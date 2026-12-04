import { useState } from "react";
import { AlertTriangle, Check, Copy, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { requestResumeReview } from "../services/careerApi";
import type { ResumeReviewResult, TargetRole } from "../types/career";

interface ResumeViewProps {
  targetRole: TargetRole;
  resumeText: string;
  resumeReview: ResumeReviewResult | null;
  weakestSkills: string[];
  strongSkills: string[];
  onSaveDraft: (text: string) => void;
  onSaveReview: (text: string, review: ResumeReviewResult) => void;
}

const SAMPLE_DRAFT = `B.Tech Student (2nd Year)

SKILLS
Python, SQL, Git, HTML/CSS, JavaScript

PROJECTS
Course Planner Tool
- Built a simple course planner web page using JavaScript and HTML/CSS
- Stored data in localStorage and worked with a teammate using Git

Campus Event Counter
- Created a Python script to count event check-ins from CSV files`;

/**
 * Resume reviewer allowing students to paste resume drafts, receive
 * Gemini or rule-based feedback, and save the score to their readiness profile.
 */
export function ResumeView({
  targetRole,
  resumeText,
  resumeReview,
  weakestSkills,
  strongSkills,
  onSaveDraft,
  onSaveReview,
}: ResumeViewProps) {
  const [loading, setLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  async function handleReview() {
    if (resumeText.trim().length < 30) {
      setErrorBanner("Please paste at least 30 characters of your resume before reviewing.");
      return;
    }
    setLoading(true);
    setErrorBanner(null);

    const res = await requestResumeReview({
      resumeText,
      targetRole,
      weakestSkills,
      strongSkills,
    });

    setLoading(false);
    onSaveReview(resumeText, res.data);
    if (res.errorMessage) {
      setErrorBanner(res.errorMessage);
    }
  }

  async function handleCopy(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      setTimeout(() => setCopiedIdx(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
            Target role: {targetRole} · 15% of overall readiness
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
            Resume reviewer
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300 max-w-2xl">
            Checks your resume against {targetRole} requirements and your current skill gaps (
            {weakestSkills.slice(0, 2).join(", ") || "core skills"}).
          </p>
        </div>

        {resumeReview && (
          <div className="shrink-0 text-left md:text-right">
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Saved resume score
            </div>
            <div className="text-3xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {resumeReview.score}
              <span className="text-base font-normal text-slate-600 dark:text-slate-300">/100</span>
            </div>
          </div>
        )}
      </div>

      <div aria-live="polite" aria-atomic="true">
        {errorBanner && (
          <div
            role="alert"
            className="rounded-xl border border-amber-400 dark:border-amber-600/70 bg-amber-50 dark:bg-amber-950/50 px-4 py-3 text-sm text-amber-950 dark:text-amber-100 flex items-start gap-2.5"
          >
            <AlertTriangle
              className="w-4 h-4 mt-0.5 shrink-0 text-amber-800 dark:text-amber-300"
              aria-hidden="true"
            />
            <span>{errorBanner}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Resume Input */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="resume-textarea"
              className="text-sm font-semibold text-[#0B1F3A] dark:text-white"
            >
              Paste resume text
            </label>
            <button
              type="button"
              onClick={() => onSaveDraft(SAMPLE_DRAFT)}
              className="text-xs font-semibold text-teal-800 dark:text-teal-300 hover:underline whitespace-nowrap min-h-[44px] sm:min-h-[32px] px-1"
            >
              Insert sample draft
            </button>
          </div>

          <textarea
            id="resume-textarea"
            rows={14}
            value={resumeText}
            onChange={(e) => onSaveDraft(e.target.value)}
            placeholder="Paste your skills, projects, coursework, and campus experience here..."
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/80 px-3.5 py-3 text-xs font-mono leading-relaxed text-[#0B1F3A] dark:text-slate-100 placeholder:text-slate-500 dark:placeholder:text-slate-400"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
              {resumeText.trim() ? resumeText.trim().split(/\s+/).length : 0} words
            </span>
            <button
              type="button"
              onClick={() => void handleReview()}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white transition-colors whitespace-nowrap min-h-[44px]"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>Reviewing resume...</span>
                </>
              ) : (
                <span>Review my resume</span>
              )}
            </button>
          </div>
        </section>

        {/* Right: Structured Feedback */}
        <section
          aria-live="polite"
          className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-6"
        >
          {loading ? (
            <div className="space-y-4 animate-pulse" aria-busy="true">
              <div className="h-5 w-44 bg-slate-200 dark:bg-slate-800 rounded" />
              <div className="h-20 w-full bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
              <div className="h-20 w-full bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
              <div className="h-28 w-full bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
            </div>
          ) : !resumeReview ? (
            <div className="py-12 text-center space-y-2">
              <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
                Structured feedback appears here
              </h2>
              <p className="text-sm text-slate-700 dark:text-slate-300 max-w-md mx-auto">
                Paste your resume text on the left and click &ldquo;Review my resume&rdquo; to get a
                role-fit score, strengths, gaps, and 3 measurable bullet rewrites.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
                    Feedback for {resumeReview.forRole}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {resumeReview.isFallback
                      ? "Keyword-based fallback check"
                      : "Reviewed by Gemini"}{" "}
                    · Score saved to your readiness profile
                  </p>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums text-teal-800 dark:text-teal-300">
                  {resumeReview.score}/100
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-teal-800 dark:text-teal-300 inline-flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Strengths</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                    {resumeReview.strengths.map((s, i) => (
                      <li key={i} className="leading-relaxed">
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Gaps against {targetRole}</span>
                  </h3>
                  <ul className="space-y-2 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                    {resumeReview.gapsAgainstRole.map((g, i) => (
                      <li key={i} className="leading-relaxed">
                        {g}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
                <h3 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                  3 improved bullet rewrites with measurable results
                </h3>
                <div className="space-y-3">
                  {resumeReview.rewrites.map((rw, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg bg-slate-50 dark:bg-slate-900/60 p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                          {idx + 1}. Focus: {rw.originalOrFocus}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleCopy(rw.improvedBullet, idx)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 dark:text-teal-300 hover:underline whitespace-nowrap min-h-[44px] sm:min-h-[32px] px-1"
                        >
                          {copiedIdx === idx ? (
                            <>
                              <Check className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Copy bullet</span>
                            </>
                          )}
                        </button>
                      </div>
                      <p className="text-sm font-medium text-[#0B1F3A] dark:text-white leading-relaxed">
                        {rw.improvedBullet}
                      </p>
                      <p className="text-xs text-slate-700 dark:text-slate-300">
                        Why it helps: {rw.impactNote}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
