import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell,
  LabelList,
} from "recharts";
import type { DimensionStat } from "../lib/skm";

export function DimensionChart({ stats }: { stats: DimensionStat[] }) {
  const data = stats.map((s) => ({
    label: s.dimension.label,
    ikm: Number(s.ikm.toFixed(1)),
    color: s.grade.color,
    gradeLetter: s.grade.letter,
    full: s.dimension.question,
    count: s.count,
    avg: Number(s.avg.toFixed(2)),
  }));

  return (
    <div className="space-y-3">
      {/* Animated Blinking Value Pills on Top of Dimension Chart */}
      <div className="flex flex-wrap items-center gap-1.5 pb-1 border-b border-slate-100">
        {data.map((d) => (
          <div
            key={d.label}
            className="inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold border transition hover:scale-105"
            style={{
              borderColor: `${d.color}40`,
              backgroundColor: `${d.color}15`,
            }}
          >
            <span
              className="h-2 w-2 rounded-full animate-ping shrink-0"
              style={{ backgroundColor: d.color }}
            />
            <span className="text-slate-700 dark:text-slate-300 font-medium truncate max-w-[80px]">
              {d.label}:
            </span>
            <span
              className="font-extrabold animate-soft-blink"
              style={{ color: d.color }}
            >
              {d.ikm}
            </span>
          </div>
        ))}
      </div>

      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ left: 8, right: 40, top: 4, bottom: 4 }}>
            <CartesianGrid horizontal={false} stroke="#eef2f7" />
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <YAxis
              type="category"
              dataKey="label"
              width={120}
              tick={{ fontSize: 11, fill: "#475569" }}
              tickLine={false}
              axisLine={false}
            />
            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as (typeof data)[number];
                return (
                  <div className="max-w-xs rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <div className="text-xs font-semibold text-slate-800">{p.label}</div>
                    <div className="mt-1 text-[11px] leading-relaxed text-slate-500">{p.full}</div>
                    <div className="mt-2 flex items-center gap-2 text-xs">
                      <span className="font-bold animate-soft-blink" style={{ color: p.color }}>
                        IKM {p.ikm} ({p.gradeLetter})
                      </span>
                      <span className="text-slate-400">· rata-rata {p.avg}/4 · n={p.count}</span>
                    </div>
                  </div>
                );
              }}
            />
            <ReferenceLine x={88.31} stroke="#10b981" strokeDasharray="4 4" />
            <ReferenceLine x={76.61} stroke="#3b82f6" strokeDasharray="4 4" />
            <ReferenceLine x={65} stroke="#f59e0b" strokeDasharray="4 4" />
            <Bar dataKey="ikm" radius={[0, 6, 6, 0]} barSize={18}>
              {data.map((d, i) => (
                <Cell key={i} fill={d.color} />
              ))}
              <LabelList
                dataKey="ikm"
                position="right"
                style={{ fontSize: "11px", fontWeight: "bold", fill: "#475569" }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
