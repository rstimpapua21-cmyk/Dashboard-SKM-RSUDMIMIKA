export interface FilterState {
  unit: string;
  gender: string;
  pendidikan: string;
  from: string;
  to: string;
  sentiment: string;
}

export function Filters({
  options,
  value,
  onChange,
  shown,
  total,
}: {
  options: { units: string[]; genders: string[]; pendidikan: string[] };
  value: FilterState;
  onChange: (next: FilterState) => void;
  shown: number;
  total: number;
}) {
  const set = (patch: Partial<FilterState>) => onChange({ ...value, ...patch });
  const active = value.unit || value.gender || value.pendidikan || value.from || value.to || value.sentiment;

  const selCls =
    "rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs text-slate-700 dark:text-slate-300 outline-none focus:border-indigo-400 dark:focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-700 transition cursor-pointer";

  return (
    <div className="no-print rounded-2xl glass-card p-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
          <svg className="h-4 w-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
          </svg>
          Filter
        </span>

        <select className={selCls} value={value.unit} onChange={(e) => set({ unit: e.target.value })}>
          <option value="">Semua Unit</option>
          {options.units.map((u) => <option key={u} value={u}>{u}</option>)}
        </select>

        <select className={selCls} value={value.gender} onChange={(e) => set({ gender: e.target.value })}>
          <option value="">Semua Gender</option>
          {options.genders.map((g) => <option key={g} value={g}>{g}</option>)}
        </select>

        <select className={selCls} value={value.pendidikan} onChange={(e) => set({ pendidikan: e.target.value })}>
          <option value="">Semua Pendidikan</option>
          {options.pendidikan.map((p) => <option key={p} value={p}>{p}</option>)}
        </select>

        <select className={selCls} value={value.sentiment} onChange={(e) => set({ sentiment: e.target.value })}>
          <option value="">Semua Mutu</option>
          <option value="A">Mutu A</option>
          <option value="B">Mutu B</option>
          <option value="C">Mutu C</option>
          <option value="D">Mutu D</option>
        </select>

        <div className="flex items-center gap-1.5">
          <input type="date" className={`${selCls} py-1.5`} value={value.from} max={value.to || undefined} onChange={(e) => set({ from: e.target.value })} />
          <span className="text-xs text-slate-400">–</span>
          <input type="date" className={`${selCls} py-1.5`} value={value.to} min={value.from || undefined} onChange={(e) => set({ to: e.target.value })} />
        </div>

        {active && (
          <button
            onClick={() => set({ unit: "", gender: "", pendidikan: "", from: "", to: "", sentiment: "" })}
            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 px-2.5 py-2 text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-950 transition active:scale-95"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M18 6 6 18 M6 6l12 12" />
            </svg>
            Reset
          </button>
        )}
      </div>
      <div className="mt-2 flex items-center gap-2 px-1 text-[10px] font-medium text-slate-400 dark:text-slate-500">
        <span>Menampilkan <b className="text-slate-600 dark:text-slate-300">{shown}</b> dari {total} responden</span>
      </div>
    </div>
  );
}
