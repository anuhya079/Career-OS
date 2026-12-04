import { useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Info, Search, Clock } from "lucide-react";
import { COLLEGE_SAMPLE_BATCH } from "../data/careerData";

/**
 * Placement cell admin dashboard displaying clearly labelled SAMPLE data
 * for a 42-student demo cohort across branches, stages, and common gaps.
 */
export function CollegeView() {
  const [branchFilter, setBranchFilter] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");

  const branches = ["All", "CSE", "IT", "Data Science", "ECE"];

  const filteredStudents = useMemo(() => {
    return COLLEGE_SAMPLE_BATCH.students.filter((student) => {
      const matchesBranch = branchFilter === "All" || student.branch === branchFilter;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        student.name.toLowerCase().includes(q) ||
        student.targetRole.toLowerCase().includes(q) ||
        student.topGap.toLowerCase().includes(q);
      return matchesBranch && matchesSearch;
    });
  }, [branchFilter, searchQuery]);

  const applyReadyCount =
    COLLEGE_SAMPLE_BATCH.stageDistribution.find((s) => s.stage === "Apply")?.count ?? 0;

  return (
    <div className="space-y-6">
      {/* Explicit Sample / Demo Data Banner */}
      <div
        role="note"
        className="rounded-xl border border-amber-400 dark:border-amber-600/70 bg-amber-50 dark:bg-amber-950/45 px-5 py-3.5 flex items-start gap-3 text-sm text-amber-950 dark:text-amber-100"
      >
        <Info
          className="w-4 h-4 mt-0.5 shrink-0 text-amber-800 dark:text-amber-300"
          aria-hidden="true"
        />
        <div>
          <strong className="font-semibold">Demo data — Placement Cell View:</strong> This dashboard
          displays sample data for a fictional cohort of{" "}
          <span className="font-mono tabular-nums">{COLLEGE_SAMPLE_BATCH.totalStudents}</span>{" "}
          students so placement officers can preview batch-wide analytics.
        </div>
      </div>

      {/* Header & Top Batch Metrics */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6">
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <p className="text-xs font-semibold text-teal-800 dark:text-teal-300">
              Placement cell analytics · Demo dataset
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1F3A] dark:text-white">
              College cohort overview
            </h1>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
              {COLLEGE_SAMPLE_BATCH.batchLabel}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pt-5">
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Sample batch size
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              {COLLEGE_SAMPLE_BATCH.totalStudents}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Batch avg readiness
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-[#0B1F3A] dark:text-white">
              55/100
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Apply-stage students
            </div>
            <div className="mt-1 text-2xl font-bold font-mono tabular-nums text-teal-800 dark:text-teal-300">
              {applyReadyCount}
            </div>
          </div>
          <div>
            <div className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Most widespread gap
            </div>
            <div className="mt-1 text-sm font-semibold text-amber-800 dark:text-amber-300">
              {COLLEGE_SAMPLE_BATCH.commonGaps[0].skill}
            </div>
          </div>
        </div>
      </div>

      {/* Stage Distribution + Common Skill Gaps + Branch Readiness */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              Stage distribution
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              42 sample students across 4 stages
            </p>
          </div>

          <div className="space-y-3.5">
            {COLLEGE_SAMPLE_BATCH.stageDistribution.map((item) => {
              const pct = Math.round((item.count / COLLEGE_SAMPLE_BATCH.totalStudents) * 100);
              return (
                <div key={item.stage} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#0B1F3A] dark:text-slate-200">
                      {item.stage}
                    </span>
                    <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                      {item.count} students ({pct}%)
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-valuenow={pct}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`${item.stage} stage: ${item.count} students (${pct}%)`}
                    className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                  >
                    <div
                      className={`h-full rounded-full ${
                        item.stage === "Learn"
                          ? "bg-amber-700 dark:bg-amber-500"
                          : item.stage === "Build"
                            ? "bg-[#0B1F3A] dark:bg-slate-400"
                            : "bg-teal-700 dark:bg-teal-400"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              Most common skill gaps
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Students marked None or Learning
            </p>
          </div>

          <div className="space-y-3.5">
            {COLLEGE_SAMPLE_BATCH.commonGaps.map((gap) => (
              <div key={gap.skill} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[#0B1F3A] dark:text-slate-200 truncate">
                    {gap.skill}
                  </span>
                  <span className="font-mono tabular-nums font-medium text-amber-800 dark:text-amber-300 shrink-0">
                    {gap.studentsMissing}/42 ({gap.percentMissing}%)
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={gap.percentMissing}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${gap.skill}: ${gap.studentsMissing} of 42 students missing (${gap.percentMissing}%)`}
                  className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-amber-700 dark:bg-amber-500"
                    style={{ width: `${gap.percentMissing}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-4">
          <div>
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              Average readiness by branch
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Target placement benchmark: 75/100
            </p>
          </div>

          <div className="space-y-4">
            {COLLEGE_SAMPLE_BATCH.branchReadiness.map((b) => (
              <div key={b.branch} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0B1F3A] dark:text-slate-200">
                    {b.branch}{" "}
                    <span className="text-slate-600 dark:text-slate-300 font-normal">
                      ({b.studentCount} students)
                    </span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-teal-800 dark:text-teal-300">
                    {b.avgReadiness}/100
                  </span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={b.avgReadiness}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${b.branch} average readiness: ${b.avgReadiness} out of 100`}
                  className="h-2.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden"
                >
                  <div
                    className="h-full rounded-full bg-teal-700 dark:bg-teal-400"
                    style={{ width: `${b.avgReadiness}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Filterable Sample Cohort Table */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
              Sample student roster (excerpt)
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              Filter by branch or search by student, role, or gap
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div
              role="radiogroup"
              aria-label="Filter by branch"
              className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 overflow-x-auto max-w-full"
            >
              {branches.map((br) => (
                <button
                  key={br}
                  type="button"
                  role="radio"
                  aria-checked={branchFilter === br}
                  onClick={() => setBranchFilter(br)}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-colors min-h-[44px] sm:min-h-[34px] ${
                    branchFilter === br
                      ? "bg-white dark:bg-slate-700 text-[#0B1F3A] dark:text-white shadow-xs"
                      : "text-slate-700 dark:text-slate-300 hover:text-[#0B1F3A] dark:hover:text-white"
                  }`}
                >
                  {br}
                </button>
              ))}
            </div>

            <div className="relative">
              <label htmlFor="college-student-search" className="sr-only">
                Search sample students by name, role, or skill gap
              </label>
              <Search
                aria-hidden="true"
                className="w-3.5 h-3.5 text-slate-600 dark:text-slate-300 absolute left-3 top-1/2 -translate-y-1/2"
              />
              <input
                id="college-student-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search student or gap..."
                className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900/80 text-xs text-[#0B1F3A] dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 min-h-[44px] sm:min-h-[36px]"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <th className="py-2.5 pr-4 font-semibold">Student</th>
                <th className="py-2.5 px-4 font-semibold">Branch</th>
                <th className="py-2.5 px-4 font-semibold">Target role</th>
                <th className="py-2.5 px-4 font-semibold">Stage</th>
                <th className="py-2.5 px-4 font-semibold">Top skill gap</th>
                <th className="py-2.5 pl-4 font-semibold text-right">Readiness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredStudents.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-600 dark:text-slate-300">
                    No sample students match your filter.
                  </td>
                </tr>
              ) : (
                filteredStudents.map((student) => (
                  <tr key={student.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                    <td className="py-3 pr-4 font-medium text-[#0B1F3A] dark:text-white whitespace-nowrap">
                      {student.name}{" "}
                      <span className="text-slate-600 dark:text-slate-300 font-normal">
                        · Y{student.year}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {student.branch}
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {student.targetRole}
                    </td>
                    <td className="py-3 px-4 font-semibold whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1 ${
                          student.stage === "Apply"
                            ? "text-teal-800 dark:text-teal-300"
                            : student.stage === "Learn"
                              ? "text-amber-800 dark:text-amber-300"
                              : "text-slate-800 dark:text-slate-200"
                        }`}
                      >
                        {student.stage === "Apply" ? (
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : student.stage === "Learn" ? (
                          <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{student.stage}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                      {student.topGap}
                    </td>
                    <td className="py-3 pl-4 text-right font-mono tabular-nums font-semibold text-[#0B1F3A] dark:text-white">
                      {student.readiness}/100
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
