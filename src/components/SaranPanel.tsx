import { useMemo, useState } from "react";
import type { Response } from "../lib/skm";
import { formatDate } from "../lib/skm";

type Tab = "semua" | "pujian" | "masukan";
// Positive feedback signals (pujian). Anything else goes to "masukan".
const POSITIVE = /terima kasih|thanks|puas|bagus|baik|mantap|senang|suka|memuaskan|pertahankan|hebat|sempurna|cepat|ramah|luar biasa|tanggap|optimal|bersih|nyaman|sabar/i;
const NEGATIVE = /kurang|tidak|belum|perlu|harus|tambah|perbaiki|keluhan|kecewa|lambat|lama|berbelit|rujukan|nyamuk|mahal|kotor|antri|panjang/i;

export function SaranPanel({ responses }: { responses: Response[] }) {
  const [tab, setTab] = useState<Tab>("semua");
  const [q, setQ] = useState("");

  const items = useMemo(() => {
    return responses
      .map((r) => {
        const text = r.saran || (r.gmaps ? `Penilaian Google Maps: ${r.gmaps}` : "");
        const rating = r.values.filter((v) => v != null);
        const avg = rating.length ? rating.reduce((a, b) => a + (b as number), 0) / rating.length : 0;
        const kind: "pujian" | "keluhan" | "netral" = POSITIVE.test(text)
          ? "pujian"
          : NEGATIVE.test(text)
          ? "keluhan"
          : "netral";
        return { r, text, avg, kind };
      })
      .filter((x) => x.text.trim().length > 0 && x.text.trim() !== "-");
  }, [responses]);

  const filtered = useMemo(() => {
    return items
      .filter((x) => {
        if (tab === "pujian") return x.kind === "pujian";
        if (tab === "masukan") return x.kind !== "pujian";
        return true;
      })
      .filter((x) => q === "" || x.text.toLowerCase().includes(q.toLowerCase()) || x.r.unit.toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (b.r.date?.getTime() ?? 0) - (a.r.date?.getTime() ?? 0));
  }, [items, tab, q]);

  const praiseCount = items.filter((x) => x.kind === "pujian").length;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-lg bg-slate-100 p-0.5 text-xs">
          {([
            ["semua", `Semua (${items.length})`],
            ["pujian", `Pujian (${praiseCount})`],
            ["masukan", `Masukan/Keluhan (${items.length - praiseCount})`],
          ] as [Tab, string][]).map(([k, label]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`rounded-md px-3 py-1.5 font-medium transition ${
                tab === k ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Cari saran / unit…"
          className="ml-auto w-full max-w-[200px] rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 outline-none focus:border-indigo-400 focus:bg-white"
        />
      </div>
      <div className="max-h-[360px] space-y-2.5 overflow-y-auto pr-1">
        {filtered.length === 0 && (
          <div className="py-10 text-center text-sm text-slate-400">Tidak ada saran sesuai filter.</div>
        )}
        {filtered.map((x) => {
          const badgeColor = x.kind === "pujian" ? "#10b981" : x.kind === "keluhan" ? "#ef4444" : "#f59e0b";
          const badgeText = x.kind === "pujian" ? "Pujian" : x.kind === "keluhan" ? "Keluhan" : "Masukan";
          return (
            <div key={x.r.id} className="rounded-xl border border-slate-100 bg-slate-50/60 p-3">
              <div className="flex items-start gap-2">
                <span
                  className="mt-0.5 inline-flex h-5 items-center rounded-full px-2 text-[10px] font-bold text-white"
                  style={{ backgroundColor: badgeColor }}
                >
                  {badgeText}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] leading-relaxed text-slate-700">{x.text}</p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400">
                    <span className="font-medium text-slate-500">{x.r.unit}</span>
                    <span>·</span>
                    <span>{formatDate(x.r.date)}</span>
                    <span>·</span>
                    <span>{x.r.gender}</span>
                    <span>·</span>
                    <span>rata-rata {x.avg.toFixed(2)}/4</span>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
