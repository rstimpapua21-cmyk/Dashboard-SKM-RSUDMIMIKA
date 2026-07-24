import type { UnitIkm } from "../lib/skm";

export function UnitPanel({ data }: { data: UnitIkm[] }) {
  if (!data.length) {
    return <div className="py-12 text-center text-sm text-slate-400">Belum ada data unit.</div>;
  }
  const max = Math.max(...data.map((d) => d.ikm), 100);
  return (
    <div className="rounded-2xl border border-slate-100 bg-white/70 p-2.5 dark:border-slate-800 dark:bg-slate-900/30">
      <div className="max-h-[16rem] overflow-y-auto pr-2">
        <div className="space-y-2.5">
          {data.map((d) => (
            <div key={d.unit} className="rounded-2xl border border-slate-100 bg-slate-50/70 p-2.5 transition hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-900/40 dark:hover:bg-slate-800/70">
              <div className="mb-2 flex items-center justify-between gap-2 text-xs">
                <span className="truncate font-bold text-slate-800 dark:text-slate-200">{d.unit}</span>
                <span className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400">{d.count} resp</span>
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold shadow-sm"
                    style={{ backgroundColor: `${d.grade.color}18`, color: d.grade.color }}
                  >
                    <span className="h-1.5 w-1.5 rounded-full animate-ping shrink-0" style={{ backgroundColor: d.grade.color }} />
                    <span className="animate-soft-blink">{d.ikm.toFixed(1)}</span>
                    <span className="text-[9px] opacity-75">({d.grade.letter})</span>
                  </span>
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${(d.ikm / max) * 100}%`, backgroundColor: d.grade.color }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
