import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { TrendPoint } from "../lib/skm";

export function TrendChart({ data }: { data: TrendPoint[] }) {
  if (!data.length) {
    return <div className="py-16 text-center text-sm text-slate-400">Belum ada data periode waktu.</div>;
  }

  const latest = data[data.length - 1];

  return (
    <div className="space-y-3">
      {/* Animated Trend Indicator Pill */}
      {latest && (
        <div className="flex items-center justify-between gap-2 pb-1 border-b border-slate-100">
          <span className="text-xs text-slate-500">Nilai IKM Periode Terakhir:</span>
          <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/60 px-3 py-1 text-xs font-bold border border-indigo-200">
            <span className="h-2 w-2 rounded-full bg-indigo-600 animate-ping" />
            <span className="text-indigo-900 dark:text-indigo-300">{latest.label}:</span>
            <span className="font-extrabold animate-soft-blink" style={{ color: latest.grade.color }}>
              IKM {latest.ikm} ({latest.grade.letter})
            </span>
          </div>
        </div>
      )}

      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ left: 0, right: 16, top: 8, bottom: 4 }}>
            <defs>
              <linearGradient id="ikmFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#eef2f7" vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
            <YAxis
              domain={[50, 100]}
              tick={{ fontSize: 11, fill: "#94a3b8" }}
              tickLine={false}
              axisLine={false}
              width={36}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.length) return null;
                const p = payload[0].payload as TrendPoint;
                return (
                  <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-lg">
                    <div className="text-xs font-semibold text-slate-800">{p.label}</div>
                    <div className="mt-1 text-xs flex items-center gap-1.5" style={{ color: p.grade.color }}>
                      <span className="h-2 w-2 rounded-full animate-ping" style={{ backgroundColor: p.grade.color }} />
                      <span className="font-bold animate-soft-blink">IKM {p.ikm}</span>
                      <span>· Mutu {p.grade.letter}</span>
                    </div>
                    <div className="text-[11px] text-slate-400">{p.count} responden</div>
                  </div>
                );
              }}
            />
            <ReferenceLine y={88.31} stroke="#10b981" strokeDasharray="4 4" />
            <ReferenceLine y={76.61} stroke="#3b82f6" strokeDasharray="4 4" />
            <ReferenceLine y={65} stroke="#f59e0b" strokeDasharray="4 4" />
            <Area
              type="monotone"
              dataKey="ikm"
              stroke="#6366f1"
              strokeWidth={2.5}
              fill="url(#ikmFill)"
              dot={{ r: 4, fill: "#6366f1" }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
