import { useState } from "react";
import type { HistoryPoint } from "../types/career";

interface ProgressChartProps {
  history: HistoryPoint[];
}

export function ProgressChart({ history }: ProgressChartProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (history.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1B2E] p-6">
        <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
          Progress history
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          Your readiness trend over time will appear here as soon as you rate skills, review your resume, or finish a mock interview.
        </p>
      </div>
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
      history.length === 1
        ? padLeft + plotW / 2
        : padLeft + (idx / (history.length - 1)) * plotW;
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
          <h3 className="text-base font-semibold text-[#0B1F3A] dark:text-white">
            Readiness progress over time
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Saved locally in your browser · {history.length} recorded checkpoint{history.length === 1 ? "" : "s"}
          </p>
        </div>
        {activePoint && (
          <div className="text-xs font-mono tabular-nums text-slate-700 dark:text-slate-200">
            {activePoint.item.dateLabel} · Readiness {activePoint.item.readiness}/100
          </div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="w-full h-44 min-w-[320px]"
          role="img"
          aria-label={`Line chart showing readiness score progression from ${history[0].readiness} to ${history[history.length - 1].readiness}`}
        >
          <defs>
            <linearGradient id="careerosReadinessGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0D9488" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0D9488" stopOpacity="0.01" />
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
                  className="fill-slate-400 dark:fill-slate-500 text-[10px] font-mono"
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
              stroke="#0D9488"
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
                      ? "fill-teal-600 stroke-white dark:stroke-[#0D1B2E]"
                      : "fill-white dark:fill-[#0D1B2E] stroke-teal-600"
                  }
                  strokeWidth="2.5"
                  style={{ cursor: "pointer" }}
                  tabIndex={0}
                  role="button"
                  aria-label={`${p.item.dateLabel}: readiness ${p.item.readiness} (${p.item.event})`}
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
                  className="fill-slate-500 dark:fill-slate-400 text-[10px] font-mono"
                >
                  {p.item.dateLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {activePoint && (
        <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-300">
          <span>
            Milestone: <strong className="font-medium text-[#0B1F3A] dark:text-white">{activePoint.item.event}</strong>
          </span>
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            Skills {activePoint.item.skillScore}% · Resume {activePoint.item.resumeScore}% · Interview {activePoint.item.interviewScore}%
          </span>
        </div>
      )}
    </section>
  );
}
