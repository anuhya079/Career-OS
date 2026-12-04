import { useState } from "react";
import { AlertTriangle, CheckCircle2, HelpCircle, Loader2, Play, Send } from "lucide-react";
import { requestInterviewFeedback, requestInterviewQuestion } from "../services/careerApi";
import type {
  InterviewAttempt,
  InterviewFeedback,
  InterviewQuestion,
  TargetRole,
} from "../types/career";

interface InterviewViewProps {
  targetRole: TargetRole;
  year: number;
  weakestSkills: string[];
  interviewAverage: number;
  history: InterviewAttempt[];
  onSaveAttempt: (attempt: InterviewAttempt) => void;
}

type InterviewMode = "mixed" | "technical" | "behavioural";

/**
 * Adaptive mock interview coach that generates one question at a time
 * targeted at the student's weakest skills and scores each answer.
 */
export function InterviewView({
  targetRole,
  year,
  weakestSkills,
  interviewAverage,
  history,
  onSaveAttempt,
}: InterviewViewProps) {
  const [mode, setMode] = useState<InterviewMode>("mixed");
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestion | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [answer, setAnswer] = useState("");
  const [latestFeedback, setLatestFeedback] = useState<InterviewFeedback | null>(null);

  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [loadingFeedback, setLoadingFeedback] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  async function handleNextQuestion() {
    setLoadingQuestion(true);
    setErrorBanner(null);
    setShowHint(false);
    setLatestFeedback(null);
    setAnswer("");

    const previousQuestions = [
      ...(currentQuestion ? [currentQuestion.question] : []),
      ...history.map((h) => h.question),
    ];

    const res = await requestInterviewQuestion({
      targetRole,
      year,
      weakestSkills,
      previousQuestions,
      mode,
    });

    setLoadingQuestion(false);
    setCurrentQuestion(res.data);
    if (res.errorMessage) {
      setErrorBanner(res.errorMessage);
    }
  }

  async function handleSubmitAnswer() {
    if (!currentQuestion) return;
    if (answer.trim().length < 10) {
      setErrorBanner("Write at least a couple of sentences before submitting for feedback.");
      return;
    }

    setLoadingFeedback(true);
    setErrorBanner(null);

    const res = await requestInterviewFeedback({
      targetRole,
      question: currentQuestion.question,
      category: currentQuestion.category,
      targetSkill: currentQuestion.targetSkill,
      answer: answer.trim(),
      weakestSkills,
    });

    setLoadingFeedback(false);
    setLatestFeedback(res.data);
    if (res.errorMessage) {
      setErrorBanner(res.errorMessage);
    }

    onSaveAttempt({
      id: `int-${Date.now()}`,
      question: currentQuestion.question,
      category: currentQuestion.category,
      targetSkill: currentQuestion.targetSkill,
      answer: answer.trim(),
      feedback: res.data,
      createdAt: new Date().toISOString(),
    });
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
            Adaptive to weakest skills:{" "}
            {weakestSkills.slice(0, 3).join(", ") || "Core fundamentals"}
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
            Mock interview coach
          </h1>
          <p className="text-sm text-slate-700 dark:text-slate-300">
            Practise one {targetRole} question at a time. Your average score counts for 15% of
            overall readiness.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 shrink-0">
          <div className="text-left lg:text-right">
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Interview average
            </div>
            <div className="text-2xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {history.length > 0 ? `${interviewAverage}/100` : "—"}
            </div>
          </div>

          <div
            role="radiogroup"
            aria-label="Question type"
            className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900"
          >
            {(["mixed", "technical", "behavioural"] as const).map((m) => (
              <button
                key={m}
                type="button"
                role="radio"
                aria-checked={mode === m}
                onClick={() => setMode(m)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors whitespace-nowrap min-h-[44px] sm:min-h-[36px] ${
                  mode === m
                    ? "bg-white dark:bg-slate-700 text-[#0B1F3A] dark:text-white shadow-xs"
                    : "text-slate-700 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white"
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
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

      {/* Active Interview Question Workspace */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-5">
        {!currentQuestion && !loadingQuestion ? (
          <div className="py-8 text-center space-y-4">
            <h2 className="text-lg font-semibold text-[#0B1F3A] dark:text-white">
              Ready for your next practice question?
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-300 max-w-lg mx-auto">
              Questions target your weakest {targetRole} areas first (
              {weakestSkills[0] || "core concepts"}) and blend technical reasoning with behavioural
              stories.
            </p>
            <button
              type="button"
              onClick={() => void handleNextQuestion()}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors min-h-[44px]"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>Get next question</span>
            </button>
          </div>
        ) : loadingQuestion ? (
          <div className="space-y-3 py-6 animate-pulse" aria-busy="true">
            <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-6 w-3/4 bg-slate-200 dark:bg-slate-800 rounded" />
            <div className="h-28 w-full bg-slate-100 dark:bg-slate-800/70 rounded-lg" />
          </div>
        ) : currentQuestion ? (
          <>
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-teal-800 dark:text-teal-300">
                  {currentQuestion.category} · {currentQuestion.difficulty} · Testing:{" "}
                  {currentQuestion.targetSkill}
                </div>
                <h2 className="text-lg font-semibold text-[#0B1F3A] dark:text-white leading-snug">
                  {currentQuestion.question}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => void handleNextQuestion()}
                disabled={loadingQuestion || loadingFeedback}
                className="shrink-0 whitespace-nowrap px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[44px] sm:min-h-[38px]"
              >
                Get next question
              </button>
            </div>

            <div>
              <button
                type="button"
                aria-expanded={showHint}
                onClick={() => setShowHint((prev) => !prev)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:text-teal-800 dark:hover:text-teal-300 min-h-[44px] sm:min-h-[32px]"
              >
                <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{showHint ? "Hide hint" : "Show coaching hint"}</span>
              </button>
              {showHint && (
                <p className="mt-2 text-xs text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-900/60 rounded-lg p-3">
                  {currentQuestion.hint}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <label
                htmlFor="interview-answer"
                className="block text-sm font-medium text-[#0B1F3A] dark:text-slate-200"
              >
                Your answer
              </label>
              <textarea
                id="interview-answer"
                rows={5}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                disabled={loadingFeedback}
                placeholder="Type your response as you would explain it in an interview..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-3.5 py-2.5 text-sm text-[#0B1F3A] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => void handleSubmitAnswer()}
                  disabled={loadingFeedback}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white transition-colors whitespace-nowrap min-h-[44px]"
                >
                  {loadingFeedback ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Evaluating answer...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Submit answer for feedback</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div aria-live="polite">
              {latestFeedback && (
                <div className="pt-5 border-t border-slate-200/80 dark:border-slate-800 space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
                        Coaching feedback
                      </h3>
                      <p className="text-xs text-slate-600 dark:text-slate-300">
                        {latestFeedback.isFallback
                          ? "Structured rubric fallback"
                          : "Evaluated by Gemini"}{" "}
                        · Saved to your interview average
                      </p>
                    </div>
                    <div className="text-2xl font-bold font-mono tabular-nums text-teal-800 dark:text-teal-300">
                      {latestFeedback.score}/100
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-lg bg-slate-50 dark:bg-slate-900/50 p-4 space-y-2">
                      <div className="text-xs font-semibold text-teal-800 dark:text-teal-300 inline-flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>What was good</span>
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                        {latestFeedback.whatWasGood.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="rounded-lg bg-slate-50 dark:bg-slate-900/50 p-4 space-y-2">
                      <div className="text-xs font-semibold text-amber-800 dark:text-amber-300 inline-flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>What was missing</span>
                      </div>
                      <ul className="space-y-1.5 text-xs text-slate-700 dark:text-slate-200 list-disc pl-4">
                        {latestFeedback.whatWasMissing.map((item, i) => (
                          <li key={i}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2">
                    <div className="text-xs font-semibold text-[#0B1F3A] dark:text-white">
                      Stronger sample answer outline
                    </div>
                    <ol className="space-y-1.5 text-xs text-slate-700 dark:text-slate-300 list-decimal pl-4">
                      {latestFeedback.sampleAnswerOutline.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>
              )}
            </div>
          </>
        ) : null}
      </section>

      {/* Past Practice Log */}
      {history.length > 0 && (
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-4">
          <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
            Recent practice log ({history.length})
          </h2>
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {history.slice(0, 5).map((item) => (
              <div
                key={item.id}
                className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2"
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    {item.category} · {item.targetSkill}
                  </div>
                  <p className="text-sm font-medium text-[#0B1F3A] dark:text-white truncate">
                    {item.question}
                  </p>
                </div>
                <div className="text-sm font-bold font-mono tabular-nums text-teal-800 dark:text-teal-300 shrink-0">
                  {item.feedback.score}/100
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
