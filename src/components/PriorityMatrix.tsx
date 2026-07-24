import { useMemo } from "react";
import type { DimensionStat } from "../lib/skm";
import { computePriorities } from "../lib/skm";

export function PriorityMatrix({ stats }: { stats: DimensionStat[] }) {
  const priorities = useMemo(() => computePriorities(stats), [stats]);

  const highPriority = priorities.filter((p) => p.priority.startsWith("Tinggi"));
  const mediumPriority = priorities.filter((p) => p.priority.startsWith("Sedang"));
  const lowPriority = priorities.filter((p) => p.priority.startsWith("Rendah"));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 p-4">
          <div className="text-xs font-bold text-rose-800 uppercase tracking-wider">
            Prioritas Utama (Tinggi)
          </div>
          <div className="mt-2 text-3xl font-extrabold text-rose-900">{highPriority.length} Unsur</div>
          <p className="mt-1 text-[11px] text-rose-700">Skor IKM &lt; 76.61 · Perlu tindakan intervensi segera</p>
        </div>

        <div className="rounded-2xl border border-amber-200 dark:border-amber-900/60 bg-amber-50/50 dark:bg-amber-950/30 p-4">
          <div className="text-xs font-bold text-amber-800 dark:text-amber-400 uppercase tracking-wider">
            Pengembangan (Sedang)
          </div>
          <div className="mt-2 text-3xl font-extrabold text-amber-900 dark:text-amber-300">{mediumPriority.length} Unsur</div>
          <p className="mt-1 text-[11px] text-amber-700 dark:text-amber-500">Skor 76.61 – 88.30 · Ditingkatkan menuju Mutu A</p>
        </div>

        <div className="rounded-2xl border border-emerald-200 dark:border-emerald-900/60 bg-emerald-50/50 dark:bg-emerald-950/30 p-4">
          <div className="text-xs font-bold text-emerald-800 dark:text-emerald-400 uppercase tracking-wider">
            Pertahankan (Sangat Baik)
          </div>
          <div className="mt-2 text-3xl font-extrabold text-emerald-900 dark:text-emerald-300">{lowPriority.length} Unsur</div>
          <p className="mt-1 text-[11px] text-emerald-700 dark:text-emerald-500">Skor &ge; 88.31 · Kinerja unggul dipertahankan</p>
        </div>
      </div>

      {/* Priority Action Table */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-3 border-b border-slate-200">Unsur Pelayanan</th>
              <th className="p-3 border-b border-slate-200 text-center">Skor IKM</th>
              <th className="p-3 border-b border-slate-200 text-center">Kategori Prioritas</th>
              <th className="p-3 border-b border-slate-200">Rekomendasi Rencana Aksi (RSUD Mimika)</th>
            </tr>
          </thead>
          <tbody>
            {priorities.map((p, idx) => {
              const badgeClass = p.priority.startsWith("Tinggi")
                ? "bg-rose-100 text-rose-800 border-rose-200"
                : p.priority.startsWith("Sedang")
                ? "bg-amber-100 text-amber-800 border-amber-200"
                : "bg-emerald-100 text-emerald-800 border-emerald-200";

              return (
                <tr key={p.dimension.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50/50"}>
                  <td className="p-3 border-b border-slate-100 font-bold text-slate-800">
                    U{p.dimension.id}. {p.dimension.unsur}
                  </td>
                  <td className="p-3 border-b border-slate-100 text-center font-bold font-mono text-slate-900">
                    {p.ikm.toFixed(1)}
                  </td>
                  <td className="p-3 border-b border-slate-100 text-center">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${badgeClass}`}>
                      {p.priority}
                    </span>
                  </td>
                  <td className="p-3 border-b border-slate-100 text-slate-700 leading-relaxed">
                    {p.recommendation}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
