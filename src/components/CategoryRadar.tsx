import { useMemo } from "react";
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  Tooltip,
  Legend,
} from "recharts";
import type { Response } from "../lib/skm";
import { DIMENSIONS, computeCategoryIkm } from "../lib/skm";
import { GradeBadge } from "./ui";

const COLORS = ["#ef4444", "#3b82f6", "#10b981", "#8b5cf6"];

export function CategoryRadar({ responses }: { responses: Response[] }) {
  const categories = useMemo(() => computeCategoryIkm(responses), [responses]);

  const radarData = useMemo(() => {
    return DIMENSIONS.map((d) => {
      const entry: Record<string, unknown> = {
        subject: d.label,
        full: d.question,
      };
      categories.forEach((cat) => {
        const stat = cat.stats.find((s) => s.dimension.id === d.id);
        entry[cat.category] = stat ? Number(stat.ikm.toFixed(1)) : 0;
      });
      return entry;
    });
  }, [categories]);

  if (!categories.length) {
    return <div className="py-12 text-center text-xs text-slate-400">Tidak ada data untuk perbandingan kategori.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Radar Chart */}
        <div className="h-80 lg:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={radarData} margin={{ top: 10, right: 20, bottom: 10, left: 20 }}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 11, fill: "#475569" }} />
              <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10, fill: "#94a3b8" }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.length) return null;
                  return (
                    <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg text-xs space-y-1">
                      <div className="font-bold text-slate-800">{payload[0]?.payload.subject}</div>
                      {payload.map((p, i) => (
                        <div key={i} className="flex items-center justify-between gap-4">
                          <span style={{ color: p.color }} className="font-semibold">{p.name}:</span>
                          <span className="font-bold font-mono">{p.value}</span>
                        </div>
                      ))}
                    </div>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }} />
              {categories.map((cat, i) => (
                <Radar
                  key={cat.category}
                  name={cat.category}
                  dataKey={cat.category}
                  stroke={COLORS[i % COLORS.length]}
                  fill={COLORS[i % COLORS.length]}
                  fillOpacity={0.25}
                />
              ))}
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Category Cards Summary */}
        <div className="space-y-3 lg:col-span-1 flex flex-col justify-center">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Perbandingan Nilai per Instalasi
          </h4>
          {categories.map((cat, i) => (
            <div
              key={cat.category}
              className="rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/60 p-3.5 space-y-1"
              style={{ borderLeftWidth: "4px", borderLeftColor: COLORS[i % COLORS.length] }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200">{cat.category}</span>
                <GradeBadge grade={cat.grade} size="sm" />
              </div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-slate-500">{cat.count} responden</span>
                <div className="inline-flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full animate-ping" style={{ backgroundColor: cat.grade.color }} />
                  <span className="text-base font-extrabold animate-soft-blink" style={{ color: cat.grade.color }}>
                    {cat.ikm.toFixed(1)}
                  </span>
                  <span className="text-[10px] text-slate-400 font-normal">/100</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detail Comparison Grid */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold">
              <th className="p-3 border-b border-slate-200">Dimensi / Unsur Pelayanan</th>
              {categories.map((c) => (
                <th key={c.category} className="p-3 border-b border-slate-200 text-center">
                  {c.category}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DIMENSIONS.map((d, idx) => (
              <tr key={d.id} className={idx % 2 === 0 ? "bg-white dark:bg-slate-900" : "bg-slate-50/50 dark:bg-slate-950/40"}>
                <td className="p-3 font-medium text-slate-800 dark:text-slate-200 border-b border-slate-100 dark:border-slate-800">
                  U{d.id}. {d.label}
                </td>
                {categories.map((cat) => {
                  const s = cat.stats.find((st) => st.dimension.id === d.id);
                  if (!s) return <td key={cat.category} className="p-3 text-center border-b border-slate-100">-</td>;
                  return (
                    <td key={cat.category} className="p-3 text-center border-b border-slate-100 font-mono">
                      <span className="font-bold inline-flex items-center gap-1 animate-soft-blink" style={{ color: s.grade.color }}>
                        <span className="h-1.5 w-1.5 rounded-full animate-ping" style={{ backgroundColor: s.grade.color }} />
                        {s.ikm.toFixed(1)}
                      </span>{" "}
                      <span className="text-[10px] text-slate-400">({s.grade.letter})</span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
