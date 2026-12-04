import { useState } from "react";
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
import { CollegeView } from "./components/CollegeView";
import { DashboardView } from "./components/DashboardView";
import { InterviewView } from "./components/InterviewView";
import { OnboardingView } from "./components/OnboardingView";
import { ResumeView } from "./components/ResumeView";
import { RoadmapView } from "./components/RoadmapView";
import { RoleFitView } from "./components/RoleFitView";
import { SkillsView } from "./components/SkillsView";
import { useCareerStore } from "./hooks/useCareerStore";
import type { NavTab, TargetRole } from "./types/career";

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

  const needsOnboarding = !state.profile.onboardingComplete || !state.profile.targetRole;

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

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? "Dashboard";

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC] dark:bg-[#071324] text-[#0B1F3A] dark:text-slate-100">
      {/* Desktop Sidebar (248px) */}
      <aside className="hidden lg:flex lg:w-[248px] lg:shrink-0 lg:flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B192C]">
        <div className="h-16 px-6 flex items-center border-b border-slate-200/80 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNavigate("dashboard")}
            className="font-display text-lg font-bold tracking-tight text-[#0B1F3A] dark:text-white whitespace-nowrap shrink-0"
          >
            CareerOS
          </button>
        </div>

        <nav aria-label="Primary navigation" className="flex-1 p-4 space-y-6 overflow-y-auto">
          <div className="space-y-1">
            {NAV_ITEMS.filter((i) => i.section === "student").map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id && !editingProfile;
              const isLocked = needsOnboarding && item.id !== "dashboard";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  disabled={isLocked}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300"
                      : isLocked
                      ? "text-slate-400 dark:text-slate-600 cursor-not-allowed"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-[#0B1F3A] dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-4 border-t border-slate-200/80 dark:border-slate-800 space-y-1">
            <div className="px-3.5 pb-1 text-xs font-medium text-slate-400 dark:text-slate-500">
              Admin demo
            </div>
            {NAV_ITEMS.filter((i) => i.section === "college").map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id && !editingProfile;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? "bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-100/80 dark:hover:bg-slate-800/60 hover:text-[#0B1F3A] dark:hover:text-white"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>

        <div className="p-4 border-t border-slate-200/80 dark:border-slate-800 space-y-3">
          {!needsOnboarding && (
            <div className="text-xs space-y-1">
              <div className="font-medium text-[#0B1F3A] dark:text-white truncate">
                {state.profile.name}
              </div>
              <div className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                Readiness {metrics.readiness}/100 · {metrics.stage}
              </div>
            </div>
          )}
          <p className="text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Guidance is a planning aid, not a guarantee of hiring outcomes.
          </p>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar Contract: 3 clean zones */}
        <header className="h-14 sm:h-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B192C] flex items-center justify-between gap-4 sm:gap-8 shrink-0">
          {/* Zone 1: Wordmark on mobile / Contextual Breadcrumb on desktop */}
          <div className="flex items-center gap-2 min-w-0">
            <span className="lg:hidden font-display text-base font-bold tracking-tight text-[#0B1F3A] dark:text-white whitespace-nowrap shrink-0">
              CareerOS
            </span>
            <span className="hidden lg:inline text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
              CareerOS <span aria-hidden="true">/</span>{" "}
              <span className="font-medium text-[#0B1F3A] dark:text-white">
                {editingProfile ? "Edit profile" : activeNavLabel}
              </span>
            </span>
          </div>

          {/* Zone 2: Quiet student context (desktop) */}
          <div className="hidden xl:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap truncate">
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

          {/* Zone 3: Demo & Reset controls */}
          <div className="flex items-center gap-2 shrink-0">
            {!confirmReset ? (
              <>
                <button
                  type="button"
                  onClick={handleLoadDemo}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-teal-600 hover:bg-teal-700 text-white transition-colors whitespace-nowrap min-h-[36px]"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Load demo student</span>
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap min-h-[36px]"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Reset my data</span>
                  <span className="sm:hidden">Reset</span>
                </button>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-xs text-amber-700 dark:text-amber-400 whitespace-nowrap">
                  Clear local data?
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="px-2.5 py-1.5 rounded-md text-xs font-medium bg-amber-600 hover:bg-amber-700 text-white whitespace-nowrap"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-2.5 py-1.5 rounded-md text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 pb-24 lg:pb-10 max-w-6xl w-full mx-auto">
          {activeTab === "college" ? (
            <CollegeView />
          ) : needsOnboarding || editingProfile ? (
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
              targetRole={state.profile.targetRole}
              skillScore={metrics.skillScore}
              skillGaps={skillGaps}
              onRateSkill={setSkillLevel}
              onNavigate={handleNavigate}
            />
          ) : activeTab === "roadmap" ? (
            <RoadmapView
              profile={state.profile}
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
              targetRole={state.profile.targetRole as TargetRole}
              resumeText={state.resumeText}
              resumeReview={state.resumeReview}
              weakestSkills={weakestSkills}
              strongSkills={strongSkills}
              onSaveDraft={saveResumeText}
              onSaveReview={saveResumeReview}
            />
          ) : activeTab === "interview" ? (
            <InterviewView
              targetRole={state.profile.targetRole as TargetRole}
              year={state.profile.year}
              weakestSkills={weakestSkills}
              interviewAverage={interviewAverage}
              history={state.interviewHistory}
              onSaveAttempt={addInterviewAttempt}
            />
          ) : null}

          {/* Mobile/Tablet Disclaimer Footer */}
          <footer className="mt-10 pt-4 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400 lg:hidden">
            CareerOS guidance is a planning aid, not a guarantee of hiring outcomes.
          </footer>
        </main>
      </div>

      {/* Mobile Scrollable Bottom Tab Bar (under 15% viewport height) */}
      <nav
        aria-label="Mobile navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B192C]/95 backdrop-blur-sm overflow-x-auto"
      >
        <div className="flex items-center px-2 py-1.5 gap-1 min-w-max">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id && !editingProfile;
            const isLocked = needsOnboarding && item.id !== "dashboard" && item.id !== "college";
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavigate(item.id)}
                disabled={isLocked}
                aria-current={isActive ? "page" : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 px-3 py-1.5 rounded-lg text-[11px] font-medium whitespace-nowrap shrink-0 min-h-[44px] ${
                  isActive
                    ? "bg-teal-50 dark:bg-teal-950/60 text-teal-800 dark:text-teal-300"
                    : isLocked
                    ? "text-slate-400 dark:text-slate-600"
                    : "text-slate-600 dark:text-slate-300"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
