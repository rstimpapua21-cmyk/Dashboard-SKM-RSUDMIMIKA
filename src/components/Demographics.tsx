import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";
import type { Response } from "../lib/skm";
import { groupCounts } from "../lib/skm";

const PALETTE = ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];

function Donut({ title, data }: { title: string; data: { name: string; value: number }[] }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  return (
    <div>
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-xs font-semibold text-slate-600">{title}</h4>
        <span className="text-[11px] text-slate-400">{total} responden</span>
      </div>
      {total === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400">Tidak ada data</div>
      ) : (
        <div className="flex items-center gap-3">
          <div className="relative h-32 w-32 shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={36}
                  outerRadius={58}
                  paddingAngle={2}
                  stroke="none"
                >
                  {data.map((_, i) => (
                    <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                  ))}
                </Pie>
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.length) return null;
                    const p = payload[0].payload as { name: string; value: number };
                    return (
                      <div className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs shadow">
                        <b className="text-slate-700">{p.name}</b>
                        <span className="text-slate-400"> · {p.value} ({((p.value / total) * 100).toFixed(1)}%)</span>
                      </div>
                    );
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="text-lg font-bold text-slate-800">{total}</span>
            </div>
          </div>
          <div className="flex-1 space-y-1">
            {data.slice(0, 6).map((d, i) => (
              <div key={d.name} className="flex items-center gap-2 text-[11px]">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: PALETTE[i % PALETTE.length] }} />
                <span className="truncate text-slate-600">{d.name}</span>
                <span className="ml-auto font-medium text-slate-400">{((d.value / total) * 100).toFixed(0)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function Demographics({ responses }: { responses: Response[] }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
      <Donut title="Unit Pelayanan" data={groupCounts(responses, (r) => r.unit)} />
      <Donut title="Jenis Kelamin" data={groupCounts(responses, (r) => r.gender)} />
      <Donut title="Pendidikan" data={groupCounts(responses, (r) => r.pendidikan || "Tidak diisi")} />
      <Donut title="Pekerjaan" data={groupCounts(responses, (r) => r.pekerjaan || "Tidak diisi")} />
    </div>
  );
}
