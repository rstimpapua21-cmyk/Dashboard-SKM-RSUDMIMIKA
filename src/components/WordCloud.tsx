import { useMemo } from "react";
import type { Response } from "../lib/skm";
import { extractKeywords } from "../lib/skm";

export function WordCloud({
  responses,
  onSelectKeyword,
  selectedKeyword,
}: {
  responses: Response[];
  onSelectKeyword?: (keyword: string) => void;
  selectedKeyword?: string;
}) {
  const keywords = useMemo(() => extractKeywords(responses), [responses]);

  if (!keywords.length) {
    return <div className="py-8 text-center text-xs text-slate-400">Tidak ada cukup kata kunci untuk ditampilkan.</div>;
  }

  const maxCount = Math.max(...keywords.map((k) => k.count), 1);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500">
          Kata/topik yang paling sering muncul pada tanggapan & saran responden. Klik topik untuk memfilter.
        </p>
        {selectedKeyword && (
          <button
            onClick={() => onSelectKeyword?.("")}
            className="text-xs font-semibold text-indigo-600 hover:underline"
          >
            Bersihkan filter topik (&times;)
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-100 bg-slate-50/50 p-4">
        {keywords.map((k) => {
          const isSelected = selectedKeyword?.toLowerCase() === k.word.toLowerCase();
          const relativeSize = Math.max(0.75, Math.min(1.4, 0.75 + (k.count / maxCount) * 0.65));

          const colorClass =
            k.sentiment === "positive"
              ? isSelected
                ? "bg-emerald-600 text-white"
                : "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100"
              : k.sentiment === "negative"
              ? isSelected
                ? "bg-rose-600 text-white"
                : "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100"
              : isSelected
              ? "bg-indigo-600 text-white"
              : "bg-white text-slate-700 border-slate-200 hover:bg-slate-100";

          return (
            <button
              key={k.word}
              onClick={() => onSelectKeyword?.(isSelected ? "" : k.word)}
              style={{ fontSize: `${relativeSize}rem` }}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-semibold transition shadow-sm ${colorClass}`}
            >
              <span>{k.word}</span>
              <span className="rounded-full bg-black/10 px-1.5 py-0.2 text-[10px] opacity-80">
                {k.count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-4 text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
          <span>Topik Positif / Pujian</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
          <span>Topik Perlu Perhatian / Keluhan</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-400" />
          <span>Topik Umum</span>
        </div>
      </div>
    </div>
  );
}
