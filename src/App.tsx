import { lazy, Suspense, useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  Building2,
  Compass,
  FileText,
  Layers,
  LayoutDashboard,
  Map,
  MessageSquare,
  RotateCcw,
  UserCheck,
} from "lucide-react";
import { DashboardView } from "./components/DashboardView";
import { InterviewView } from "./components/InterviewView";
import { OnboardingView } from "./components/OnboardingView";
import { ResumeView } from "./components/ResumeView";
import { RoadmapView } from "./components/RoadmapView";
import { RoleFitView } from "./components/RoleFitView";
import { SkillsView } from "./components/SkillsView";
import { useCareerStore } from "./hooks/useCareerStore";
import type { NavTab, TargetRole } from "./types/career";

const CollegeView = lazy(() =>
  import("./components/CollegeView").then((m) => ({ default: m.CollegeView }))
);

const NAV_ITEMS: Array<{
  id: NavTab;
  label: string;
  icon: typeof LayoutDashboard;
  section: "student" | "college";
}> = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, section: "student" },
  { id: "skills", label: "Skills", icon: Layers, section: "student" },
  { id: "roadmap", label: "Roadmap", icon: Map, section: "student" },
  { id: "role-fit", label: "Role Fit", icon: Compass, section: "student" },
  { id: "resume", label: "Resume", icon: FileText, section: "student" },
  { id: "interview", label: "Interview", icon: MessageSquare, section: "student" },
  { id: "college", label: "College View", icon: Building2, section: "college" },
];

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return true;
    }
    return window.matchMedia("(min-width: 1024px)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
      return;
    }
    const mq = window.matchMedia("(min-width: 1024px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return isDesktop;
}

/**
 * Root CareerOS application shell implementing the WAI-ARIA tabs pattern,
 * semantic landmarks (header, nav, main, footer), skip navigation, and
 * connected student + placement-cell workspaces.
 */
export default function App() {
  const {
    state,
    metrics,
    skillGaps,
    roleFits,
    nextActions,
    interviewAverage,
    weakestSkills,
    strongSkills,
    updateProfile,
    setTargetRole,
    setSkillLevel,
    setRoadmap,
    saveResumeText,
    saveResumeReview,
    addInterviewAttempt,
    loadDemoStudent,
    resetAllData,
  } = useCareerStore();

  const [activeTab, setActiveTab] = useState<NavTab>("dashboard");
  const [editingProfile, setEditingProfile] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const isDesktop = useIsDesktop();
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const needsOnboarding = !state.profile.onboardingComplete || !state.profile.targetRole;
  const effectiveRole: TargetRole =
    (state.profile.targetRole as TargetRole) || "Software Developer";

  function handleNavigate(tab: NavTab) {
    setEditingProfile(false);
    setActiveTab(tab);
  }

  function handleLoadDemo() {
    loadDemoStudent();
    setEditingProfile(false);
    setConfirmReset(false);
    setActiveTab("dashboard");
  }

  function handleReset() {
    resetAllData();
    setConfirmReset(false);
    setEditingProfile(false);
    setActiveTab("dashboard");
  }

  function handleTabKeyDown(e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) {
    let nextIndex: number | null = null;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % NAV_ITEMS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (currentIndex - 1 + NAV_ITEMS.length) % NAV_ITEMS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = NAV_ITEMS.length - 1;
    }

    if (nextIndex !== null) {
      e.preventDefault();
      const targetItem = NAV_ITEMS[nextIndex];
      handleNavigate(targetItem.id);
      tabRefs.current[targetItem.id]?.focus();
    }
  }

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? "Dashboard";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC] dark:bg-[#071324] text-[#0B1F3A] dark:text-slate-100">
      {/* Skip to main content link — first focusable element */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-lg focus:bg-[#0B1F3A] focus:text-white focus:text-sm focus:font-medium focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Desktop Sidebar Navigation */}
      {isDesktop && (
        <aside className="flex w-[248px] shrink-0 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B192C]">
          <div className="h-16 px-6 flex items-center border-b border-slate-200/80 dark:border-slate-800">
            <button
              type="button"
              onClick={() => handleNavigate("dashboard")}
              className="font-display text-lg font-bold tracking-tight text-[#0B1F3A] dark:text-white whitespace-nowrap shrink-0 min-h-[44px]"
            >
              CareerOS
            </button>
          </div>

          <nav
            aria-label="Primary workspace navigation"
            className="flex-1 p-4 space-y-6 overflow-y-auto"
          >
            <div
              role="tablist"
              aria-label="CareerOS sections"
              aria-orientation="vertical"
              className="space-y-1"
            >
              {NAV_ITEMS.map((item, idx) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                const showDivider = item.id === "college";

                return (
                  <div key={item.id}>
                    {showDivider && (
                      <div className="my-4 pt-4 border-t border-slate-200/80 dark:border-slate-800 px-3.5 pb-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                        Admin demo
                      </div>
                    )}
                    <button
                      ref={(el) => {
                        tabRefs.current[item.id] = el;
                      }}
                      id={`tab-${item.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-controls={`panel-${item.id}`}
                      tabIndex={isActive ? 0 : -1}
                      onClick={() => handleNavigate(item.id)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap min-h-[44px] ${
                        isActive
                          ? "bg-teal-50 dark:bg-teal-950/70 text-teal-900 dark:text-teal-200"
                          : "text-slate-700 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-[#0B1F3A] dark:hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{item.label}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </nav>

          <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 space-y-2">
            {!needsOnboarding && (
              <div className="text-xs space-y-1">
                <div className="font-semibold text-[#0B1F3A] dark:text-white truncate">
                  {state.profile.name}
                </div>
                <div className="text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                  Readiness {metrics.readiness}/100 · {metrics.stage}
                </div>
              </div>
            )}
          </div>
        </aside>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: 3 clean zones */}
        <header className="h-14 sm:h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B192C] flex items-center justify-between gap-4 sm:gap-8 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden font-display text-base font-bold tracking-tight text-[#0B1F3A] dark:text-white whitespace-nowrap shrink-0">
              CareerOS
            </span>
            <span className="hidden lg:inline text-sm text-slate-600 dark:text-slate-300 whitespace-nowrap truncate">
              CareerOS <span aria-hidden="true">/</span>{" "}
              <span className="font-semibold text-[#0B1F3A] dark:text-white">
                {editingProfile ? "Edit profile" : activeNavLabel}
              </span>
            </span>
          </div>

          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 whitespace-nowrap truncate">
            {needsOnboarding ? (
              <span>Student profile setup</span>
            ) : (
              <>
                <span>{state.profile.name}</span>
                <span aria-hidden="true">·</span>
                <span>Year {state.profile.year}</span>
                <span aria-hidden="true">·</span>
                <span>{state.profile.targetRole}</span>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {!confirmReset ? (
              <>
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-700 hover:bg-teal-800 text-white transition-colors whitespace-nowrap min-h-[44px] sm:min-h-[38px]"
                >
                  <UserCheck className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Load demo student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[44px] sm:min-h-[38px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Reset my data</span>
                  <span className="sm:hidden">Reset</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2" role="alert">
                <span className="text-xs font-medium text-amber-800 dark:text-amber-300 whitespace-nowrap">
                  Clear local data?
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-amber-700 hover:bg-amber-800 text-white whitespace-nowrap min-h-[44px] sm:min-h-[34px]"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 whitespace-nowrap min-h-[44px] sm:min-h-[34px]"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main Content Landmark & Tabpanel */}
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl w-full mx-auto flex flex-col justify-between"
        >
          <div
            role="tabpanel"
            id={`panel-${activeTab}`}
            aria-labelledby={`tab-${activeTab}`}
            tabIndex={0}
          >
            {activeTab === "college" ? (
              <Suspense
                fallback={
                  <div
                    role="status"
                    aria-live="polite"
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-8 text-sm text-slate-700 dark:text-slate-300"
                  >
                    Loading College View...
                  </div>
                }
              >
                <CollegeView />
              </Suspense>
            ) : (activeTab === "dashboard" && needsOnboarding) || editingProfile ? (
              <OnboardingView
                profile={state.profile}
                onSaveProfile={updateProfile}
                onLoadDemo={handleLoadDemo}
                isEditing={editingProfile && !needsOnboarding}
                onDoneEditing={() => setEditingProfile(false)}
              />
            ) : activeTab === "dashboard" ? (
              <DashboardView
                state={state}
                metrics={metrics}
                skillGaps={skillGaps}
                nextActions={nextActions}
                onNavigate={handleNavigate}
                onEditProfile={() => setEditingProfile(true)}
              />
            ) : activeTab === "skills" ? (
              <SkillsView
                targetRole={effectiveRole}
                skillScore={metrics.skillScore}
                skillGaps={skillGaps}
                onRateSkill={setSkillLevel}
                onNavigate={handleNavigate}
              />
            ) : activeTab === "roadmap" ? (
              <RoadmapView
                profile={{ ...state.profile, targetRole: effectiveRole }}
                skillGaps={skillGaps}
                readinessScore={metrics.readiness}
                stage={metrics.stage}
                roadmap={state.roadmap}
                onSaveRoadmap={setRoadmap}
              />
            ) : activeTab === "role-fit" ? (
              <RoleFitView
                currentRole={state.profile.targetRole}
                roleFits={roleFits}
                onSwitchRole={(role: TargetRole) => setTargetRole(role)}
                onNavigate={handleNavigate}
              />
            ) : activeTab === "resume" ? (
              <ResumeView
                targetRole={effectiveRole}
                resumeText={state.resumeText}
                resumeReview={state.resumeReview}
                weakestSkills={weakestSkills}
                strongSkills={strongSkills}
                onSaveDraft={saveResumeText}
                onSaveReview={saveResumeReview}
              />
            ) : activeTab === "interview" ? (
              <InterviewView
                targetRole={effectiveRole}
                year={state.profile.year}
                weakestSkills={weakestSkills}
                interviewAverage={interviewAverage}
                history={state.interviewHistory}
                onSaveAttempt={addInterviewAttempt}
              />
            ) : null}
          </div>

          <footer className="mt-10 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
            CareerOS guidance is a planning aid and does not guarantee hiring or placement outcomes.
          </footer>
        </main>
      </div>

      {/* Mobile Scrollable Bottom Tab Bar */}
      {!isDesktop && (
        <nav
          aria-label="Mobile workspace navigation"
          className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B192C]/95 backdrop-blur-sm overflow-x-auto"
        >
          <div
            role="tablist"
            aria-label="CareerOS sections"
            aria-orientation="horizontal"
            className="flex items-center px-2 py-1.5 gap-1 min-w-max"
          >
            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  ref={(el) => {
                    tabRefs.current[item.id] = el;
                  }}
                  id={`tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`panel-${item.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => handleNavigate(item.id)}
                  onKeyDown={(e) => handleTabKeyDown(e, idx)}
                  className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 min-h-[44px] min-w-[44px] ${
                    isActive
                      ? "bg-teal-50 dark:bg-teal-950/70 text-teal-900 dark:text-teal-200"
                      : "text-slate-700 dark:text-slate-300"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
