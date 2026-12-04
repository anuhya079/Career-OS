import { useState } from "react";
import { Table } from "lucide-react";
import type { HistoryPoint } from "../types/career";

interface ProgressChartProps {
  history: HistoryPoint[];
}

/**
 * Displays readiness progression over time as an interactive SVG chart
 * paired with an accessible toggleable data table alternative.
 */
export function ProgressChart({ history }: ProgressChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  if (history.length === 0) {
    return (
      <section
        aria-label="Readiness score progress history"
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6"
      >
        <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">Progress history</h2>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          Your readiness trend over time will appear here as soon as you rate skills, review your
          resume, or finish a mock interview.
        </p>
      </section>
    );
  }

  const width = 560;
  const height = 180;
  const padLeft = 34;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const points = history.map((item, idx) => {
    const x =
      history.length === 1 ? padLeft + plotW / 2 : padLeft + (idx / (history.length - 1)) * plotW;
    const y = padTop + plotH - (Math.max(0, Math.min(100, item.readiness)) / 100) * plotH;
    return { x, y, item, idx };
  });

  const linePath = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");

  const areaPath =
    points.length > 1
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`
      : "";

  const activePoint =
    selectedIndex !== null && points[selectedIndex]
      ? points[selectedIndex]
      : points[points.length - 1];

  return (
    <section
      aria-label="Readiness score progress history"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
            Readiness progress over time
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-300">
            Saved locally · {history.length} checkpoint{history.length === 1 ? "" : "s"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          aria-expanded={showTable}
          className="inline-flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors min-h-[44px] sm:min-h-[36px]"
        >
          <Table className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{showTable ? "Show chart" : "View data table"}</span>
        </button>
      </div>

      {!showTable ? (
        <>
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${width} ${height}`}
              className="w-full h-44 min-w-[320px]"
              role="group"
              aria-label={`Line chart showing readiness score progression from ${history[0].readiness} to ${history[history.length - 1].readiness} out of 100 across ${history.length} checkpoints.`}
            >
              <defs>
                <linearGradient id="careerosReadinessGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F766E" stopOpacity="0.24" />
                  <stop offset="100%" stopColor="#0F766E" stopOpacity="0.02" />
                </linearGradient>
              </defs>

              {[0, 25, 50, 75, 100].map((tick) => {
                const y = padTop + plotH - (tick / 100) * plotH;
                return (
                  <g key={tick}>
                    <line
                      x1={padLeft}
                      y1={y}
                      x2={width - padRight}
                      y2={y}
                      className="stroke-slate-200 dark:stroke-slate-800"
                      strokeDasharray={tick === 0 ? undefined : "3 3"}
                      strokeWidth="1"
                    />
                    <text
                      x={padLeft - 8}
                      y={y + 3}
                      textAnchor="end"
                      className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {areaPath && <path d={areaPath} fill="url(#careerosReadinessGrad)" />}

              {points.length > 1 && (
                <path
                  d={linePath}
                  fill="none"
                  stroke="#0F766E"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {points.map((p) => {
                const isSelected = activePoint?.idx === p.idx;
                return (
                  <g key={p.item.id}>
                    <circle
                      cx={p.x}
                      cy={p.y}
                      r={isSelected ? 6 : 4.5}
                      className={
                        isSelected
                          ? "fill-teal-700 dark:fill-teal-400 stroke-white dark:stroke-[#0D1B2E]"
                          : "fill-white dark:fill-[#0D1B2E] stroke-teal-700 dark:stroke-teal-400"
                      }
                      strokeWidth="2.5"
                      style={{ cursor: "pointer" }}
                      tabIndex={0}
                      role="button"
                      aria-label={`${p.item.dateLabel}: readiness ${p.item.readiness} out of 100 (${p.item.event})`}
                      onClick={() => setSelectedIndex(p.idx)}
                      onMouseEnter={() => setSelectedIndex(p.idx)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedIndex(p.idx);
                        }
                      }}
                    />
                    <text
                      x={p.x}
                      y={height - 8}
                      textAnchor="middle"
                      className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono"
                    >
                      {p.item.dateLabel}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {activePoint && (
            <div
              aria-live="polite"
              className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-700 dark:text-slate-300"
            >
              <span>
                Milestone:{" "}
                <strong className="font-semibold text-[#0B1F3A] dark:text-white">
                  {activePoint.item.event}
                </strong>
              </span>
              <span className="font-mono tabular-nums text-slate-700 dark:text-slate-300">
                Readiness {activePoint.item.readiness}/100 · Skills {activePoint.item.skillScore}% ·
                Resume {activePoint.item.resumeScore}% · Interview {activePoint.item.interviewScore}
                %
              </span>
            </div>
          )}
        </>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <caption className="sr-only">
              Readiness progress checkpoints showing date, milestone, and component scores
            </caption>
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                <th className="py-2 pr-3 font-medium">Date</th>
                <th className="py-2 px-3 font-medium">Milestone</th>
                <th className="py-2 pl-3 font-medium text-right">Readiness</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {history.map((h) => (
                <tr key={h.id}>
                  <td className="py-2 pr-3 font-mono tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                    {h.dateLabel}
                  </td>
                  <td className="py-2 px-3 text-[#0B1F3A] dark:text-white">{h.event}</td>
                  <td className="py-2 pl-3 text-right font-mono tabular-nums font-semibold text-teal-800 dark:text-teal-300">
                    {h.readiness}/100
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Always-available screen reader summary table when chart view is active */}
      {!showTable && (
        <table className="sr-only">
          <caption>Readiness progress history</caption>
          <thead>
            <tr>
              <th>Date</th>
              <th>Milestone</th>
              <th>Readiness Score</th>
            </tr>
          </thead>
          <tbody>
            {history.map((h) => (
              <tr key={`sr-${h.id}`}>
                <td>{h.dateLabel}</td>
                <td>{h.event}</td>
                <td>{h.readiness}/100</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
