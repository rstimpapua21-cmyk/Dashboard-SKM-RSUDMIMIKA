import { useMemo, useState, type ReactNode } from "react";
import type { Response } from "../lib/skm";
import { formatDateTime } from "../lib/skm";
import { GradeBadge } from "./ui";

type SortKey = "date" | "unit" | "avg";

export function DataTable({ responses }: { responses: Response[] }) {
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<SortKey>("date");
  const [asc, setAsc] = useState(false);

  const rows = useMemo(() => {
    const filtered = responses
      .map((r) => {
        const ratings = r.values.filter((v) => v != null) as number[];
        const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
        return { r, avg };
      })
      .filter(
        ({ r }) =>
          q === "" ||
          r.unit.toLowerCase().includes(q.toLowerCase()) ||
          r.gender.toLowerCase().includes(q.toLowerCase()) ||
          r.pekerjaan.toLowerCase().includes(q.toLowerCase()) ||
          r.saran.toLowerCase().includes(q.toLowerCase())
      );
    filtered.sort((a, b) => {
      let cmp = 0;
      if (sort === "date") cmp = (a.r.date?.getTime() ?? 0) - (b.r.date?.getTime() ?? 0);
      else if (sort === "unit") cmp = a.r.unit.localeCompare(b.r.unit);
      else cmp = a.avg - b.avg;
      return asc ? cmp : -cmp;
    });
    return filtered.slice(0, 100);
  }, [responses, q, sort, asc]);

  const setSortKey = (k: SortKey) => {
    if (k === sort) setAsc(!asc);
    else {
      setSort(k);
      setAsc(false);
    }
  };

  const arrow = (k: SortKey) => (sort === k ? (asc ? " ▲" : " ▼") : "");

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari unit, gender, pekerjaan, saran…"
          className="w-full max-w-xs rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-400 focus:bg-white"
        />
        <span className="ml-auto text-[11px] text-slate-400">
          Menampilkan {rows.length} dari {responses.length} responden
        </span>
      </div>
      <div className="max-h-[440px] overflow-auto rounded-xl border border-slate-100">
        <table className="w-full border-collapse text-left text-xs">
          <thead className="sticky top-0 z-10 bg-slate-50 text-[11px] uppercase tracking-wide text-slate-500">
            <tr>
              <Th onClick={() => setSortKey("date")}>Waktu{arrow("date")}</Th>
              <Th onClick={() => setSortKey("unit")}>Unit{arrow("unit")}</Th>
              <th className="px-3 py-2.5 font-semibold">Gender</th>
              <th className="px-3 py-2.5 font-semibold">Pendidikan</th>
              <Th onClick={() => setSortKey("avg")}>Rata-rata{arrow("avg")}</Th>
              <th className="px-3 py-2.5 font-semibold text-right">Saran</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ r, avg }) => (
              <tr key={r.id} className="border-t border-slate-100 hover:bg-slate-50/70">
                <td className="whitespace-nowrap px-3 py-2.5 text-slate-600">{formatDateTime(r.date)}</td>
                <td className="px-3 py-2.5 font-medium text-slate-700">{r.unit}</td>
                <td className="px-3 py-2.5 text-slate-500">{r.gender}</td>
                <td className="px-3 py-2.5 text-slate-500">{r.pendidikan || "-"}</td>
                <td className="px-3 py-2.5">
                  <GradeBadge grade={gradeFromAvg(avg)} />
                </td>
                <td className="max-w-[260px] truncate px-3 py-2.5 text-right text-slate-500">
                  {r.saran ? r.saran : <span className="text-slate-300">—</span>}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-10 text-center text-slate-400">
                  Tidak ada data yang cocok.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <th onClick={onClick} className="cursor-pointer select-none px-3 py-2.5 font-semibold hover:text-slate-700">
      {children}
    </th>
  );
}

function gradeFromAvg(avg: number) {
  const ikm = avg * 25;
  if (ikm >= 88.31) return { letter: "A", label: "Sangat Baik", color: "#10b981" };
  if (ikm >= 76.61) return { letter: "B", label: "Baik", color: "#3b82f6" };
  if (ikm >= 65) return { letter: "C", label: "Kurang Baik", color: "#f59e0b" };
  return { letter: "D", label: "Tidak Baik", color: "#ef4444" };
}
