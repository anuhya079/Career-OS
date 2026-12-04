import { useState, type FormEvent } from "react";
import { ArrowRight, Loader2, Sparkles, AlertTriangle, CheckCircle2 } from "lucide-react";
import { ALL_ROLES, ROLE_DEFINITIONS } from "../data/careerData";
import { requestRoleSuggestions } from "../services/careerApi";
import type { RoleSuggestionResponse, StudentProfile, TargetRole } from "../types/career";

interface OnboardingViewProps {
  profile: StudentProfile;
  onSaveProfile: (patch: Partial<StudentProfile>, eventLabel?: string) => void;
  onLoadDemo: () => void;
  isEditing?: boolean;
  onDoneEditing?: () => void;
}

const BRANCH_OPTIONS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Data Science & AI",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Other",
];

/**
 * Onboarding and profile editor view supporting target role selection
 * and AI-powered role suggestions from student interests.
 */
export function OnboardingView({
  profile,
  onSaveProfile,
  onLoadDemo,
  isEditing = false,
  onDoneEditing,
}: OnboardingViewProps) {
  const [name, setName] = useState(profile.name);
  const [year, setYear] = useState<1 | 2 | 3 | 4>(profile.year || 2);
  const [branch, setBranch] = useState(profile.branch || BRANCH_OPTIONS[0]);
  const [interests, setInterests] = useState(profile.interests);
  const [selectedOption, setSelectedOption] = useState<TargetRole | "not_sure">(
    profile.targetRole || "Software Developer"
  );

  const [suggestLoading, setSuggestLoading] = useState(false);
  const [suggestionResult, setSuggestionResult] = useState<RoleSuggestionResponse | null>(null);
  const [suggestionError, setSuggestionError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  async function handleGetSuggestions() {
    if (interests.trim().length < 5) {
      setFormError(
        "Tell us a little about what you enjoy learning or building so we can suggest fitting roles."
      );
      return;
    }
    setFormError(null);
    setSuggestLoading(true);
    setSuggestionError(null);

    const res = await requestRoleSuggestions({
      name: name.trim() || "Student",
      year,
      branch,
      interests: interests.trim(),
    });

    setSuggestLoading(false);
    setSuggestionResult(res.data);
    if (res.errorMessage) {
      setSuggestionError(res.errorMessage);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!name.trim()) {
      setFormError("Please enter your name.");
      return;
    }
    if (selectedOption === "not_sure") {
      if (!suggestionResult) {
        void handleGetSuggestions();
      } else {
        setFormError("Pick one of the suggested roles below to set up your skill plan.");
      }
      return;
    }

    setFormError(null);
    onSaveProfile(
      {
        name: name.trim(),
        year,
        branch,
        interests: interests.trim(),
        targetRole: selectedOption,
        onboardingComplete: true,
      },
      isEditing
        ? `Updated profile (${selectedOption})`
        : `Completed onboarding for ${selectedOption}`
    );
    if (onDoneEditing) onDoneEditing();
  }

  return (
    <div className="max-w-3xl mx-auto">
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
              {isEditing ? "Student profile" : "Welcome to CareerOS"}
            </p>
            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
              {isEditing
                ? "Update your profile & target role"
                : "Set up your connected career plan"}
            </h1>
            <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
              One shared profile powers your skill gaps, 12-week roadmap, resume feedback, and mock
              interviews.
            </p>
          </div>
          {!isEditing && (
            <button
              type="button"
              onClick={onLoadDemo}
              className="shrink-0 whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium border border-teal-700/40 bg-teal-50 dark:bg-teal-950/60 text-teal-900 dark:text-teal-200 hover:bg-teal-100 dark:hover:bg-teal-900/70 transition-colors min-h-[44px]"
            >
              Load demo student
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="pt-6 space-y-6">
          <div aria-live="polite" aria-atomic="true">
            {formError && (
              <div
                role="alert"
                className="rounded-lg border border-amber-400 dark:border-amber-600/70 bg-amber-50 dark:bg-amber-950/50 px-4 py-3 text-sm text-amber-950 dark:text-amber-100 flex items-start gap-2.5"
              >
                <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0 text-amber-800 dark:text-amber-300" />
                <span>{formError}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="student-name"
                className="block text-sm font-medium text-[#0B1F3A] dark:text-slate-200 mb-1.5"
              >
                Your name
              </label>
              <input
                id="student-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Nair"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-3.5 py-2.5 text-sm text-[#0B1F3A] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 min-h-[44px]"
              />
            </div>

            <div>
              <label
                htmlFor="student-branch"
                className="block text-sm font-medium text-[#0B1F3A] dark:text-slate-200 mb-1.5"
              >
                Branch / major
              </label>
              <select
                id="student-branch"
                value={branch}
                onChange={(e) => setBranch(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-3.5 py-2.5 text-sm text-[#0B1F3A] dark:text-white min-h-[44px]"
              >
                {BRANCH_OPTIONS.map((b) => (
                  <option key={b} value={b}>
                    {b}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span
              id="year-group-label"
              className="block text-sm font-medium text-[#0B1F3A] dark:text-slate-200 mb-2"
            >
              Year of study
            </span>
            <div
              className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              role="radiogroup"
              aria-labelledby="year-group-label"
            >
              {([1, 2, 3, 4] as const).map((y) => (
                <button
                  key={y}
                  type="button"
                  role="radio"
                  aria-checked={year === y}
                  onClick={() => setYear(y)}
                  className={`py-2.5 px-3 rounded-lg text-sm font-medium transition-colors border min-h-[44px] whitespace-nowrap ${
                    year === y
                      ? "bg-[#0B1F3A] dark:bg-teal-700 text-white border-[#0B1F3A] dark:border-teal-600"
                      : "bg-slate-50 dark:bg-slate-900/60 text-slate-800 dark:text-slate-200 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }`}
                >
                  Year {y}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="student-interests"
              className="block text-sm font-medium text-[#0B1F3A] dark:text-slate-200 mb-1.5"
            >
              What do you enjoy learning or building?
            </label>
            <textarea
              id="student-interests"
              rows={3}
              value={interests}
              onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. Solving logic puzzles, designing clean web pages, finding patterns in datasets, or securing networks."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 px-3.5 py-2.5 text-sm text-[#0B1F3A] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400"
            />
          </div>

          <div>
            <span
              id="role-group-label"
              className="block text-sm font-medium text-[#0B1F3A] dark:text-slate-200 mb-2"
            >
              Target role
            </span>
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-3"
              role="radiogroup"
              aria-labelledby="role-group-label"
            >
              {ALL_ROLES.map((role) => {
                const isSelected = selectedOption === role;
                return (
                  <button
                    key={role}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => setSelectedOption(role)}
                    className={`text-left rounded-lg p-3.5 border transition-colors min-h-[44px] ${
                      isSelected
                        ? "border-teal-700 bg-teal-50/80 dark:bg-teal-950/50 dark:border-teal-400"
                        : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 hover:border-slate-400 dark:hover:border-slate-600"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-semibold text-sm text-[#0B1F3A] dark:text-white">
                        {role}
                      </span>
                      {isSelected && (
                        <CheckCircle2
                          aria-hidden="true"
                          className="w-4 h-4 text-teal-700 dark:text-teal-300 shrink-0"
                        />
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                      {ROLE_DEFINITIONS[role].summary}
                    </p>
                  </button>
                );
              })}

              <button
                type="button"
                role="radio"
                aria-checked={selectedOption === "not_sure"}
                onClick={() => setSelectedOption("not_sure")}
                className={`text-left rounded-lg p-3.5 border transition-colors min-h-[44px] ${
                  selectedOption === "not_sure"
                    ? "border-amber-700 bg-amber-50/80 dark:bg-amber-950/40 dark:border-amber-400"
                    : "border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/40 hover:border-slate-400 dark:hover:border-slate-600"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-semibold text-sm text-[#0B1F3A] dark:text-white">
                    Not sure yet — suggest roles with AI
                  </span>
                  <Sparkles
                    aria-hidden="true"
                    className="w-4 h-4 text-amber-800 dark:text-amber-300 shrink-0"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-700 dark:text-slate-300">
                  Match your interests and branch to the best-fitting roles.
                </p>
              </button>
            </div>
          </div>

          {selectedOption === "not_sure" && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 p-4 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-sm font-semibold text-[#0B1F3A] dark:text-white">
                    AI role matcher
                  </h2>
                  <p className="text-xs text-slate-700 dark:text-slate-300">
                    Uses your interests above to rank the top 3 career tracks for you.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleGetSuggestions()}
                  disabled={suggestLoading}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white transition-colors whitespace-nowrap min-h-[44px]"
                >
                  {suggestLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                      <span>Finding best roles...</span>
                    </>
                  ) : (
                    <span>Suggest roles for me</span>
                  )}
                </button>
              </div>

              <div aria-live="polite" className="space-y-3">
                {suggestionError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-amber-400 dark:border-amber-600/70 bg-amber-50 dark:bg-amber-950/50 px-3.5 py-2.5 text-xs text-amber-950 dark:text-amber-100 flex items-start gap-2"
                  >
                    <AlertTriangle className="w-4 h-4 shrink-0 text-amber-800 dark:text-amber-300" />
                    <span>{suggestionError}</span>
                  </div>
                )}

                {suggestionResult && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-700 dark:text-slate-300">
                      {suggestionResult.rationale}
                    </p>
                    <div className="grid grid-cols-1 gap-2.5">
                      {suggestionResult.suggestions.map((s) => (
                        <div
                          key={s.role}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1B2E] p-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                        >
                          <div className="space-y-1">
                            <div className="font-semibold text-sm text-[#0B1F3A] dark:text-white">
                              {s.role}
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-300">
                              {s.fitReason}
                            </p>
                            <div className="text-xs font-medium text-teal-800 dark:text-teal-300">
                              Fits: {s.matchingInterests.join(" · ")}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setSelectedOption(s.role)}
                            className="shrink-0 whitespace-nowrap px-3.5 py-2 rounded-lg text-xs font-medium bg-[#0B1F3A] dark:bg-teal-700 text-white hover:opacity-90 transition-opacity min-h-[44px]"
                          >
                            Choose {s.role}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-200/80 dark:border-slate-800">
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Saved privately in your browser.
            </p>
            <div className="flex items-center gap-3">
              {isEditing && onDoneEditing && (
                <button
                  type="button"
                  onClick={onDoneEditing}
                  className="px-4 py-2 rounded-lg text-sm font-medium border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 min-h-[44px]"
                >
                  Cancel
                </button>
              )}
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors min-h-[44px] whitespace-nowrap"
              >
                <span>{isEditing ? "Save profile changes" : "Save and open dashboard"}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
