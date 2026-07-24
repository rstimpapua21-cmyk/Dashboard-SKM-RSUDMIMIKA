import type { ReactNode } from "react";
import type { DimensionStat, Grade, Response } from "../lib/skm";

function Icon({ path, bg }: { path: string; bg: string }) {
  return (
    <div
      className="flex h-12 w-12 items-center justify-center rounded-xl relative shrink-0"
      style={{ backgroundColor: bg }}
    >
      <span className="absolute -top-1 -right-1 flex h-3 w-3">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full opacity-75" style={{ backgroundColor: bg }} />
        <span className="relative inline-flex rounded-full h-3 w-3 bg-white" />
      </span>
      <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        <path d={path} />
      </svg>
    </div>
  );
}

export function KpiCards({
  responses,
  overall,
  stats,
}: {
  responses: Response[];
  overall: { ikm: number; avg: number; grade: Grade };
  stats: DimensionStat[];
}) {
  const answered = responses.length;
  const positive = responses.reduce((acc, r) => {
    return acc + r.values.filter((v) => v != null && v >= 3).length;
  }, 0);
  const totalRatings = responses.reduce(
    (acc, r) => acc + r.values.filter((v) => v != null).length,
    0
  );
  const puasPct = totalRatings ? Math.round((positive / totalRatings) * 100) : 0;

  const units = new Set(responses.map((r) => r.unit)).size;

  const sorted = [...stats].sort((a, b) => b.ikm - a.ikm);
  const best = sorted[0];
  const worst = sorted[sorted.length - 1];
  const bestWorstHint = best && worst ? `${best.dimension.label} ${best.ikm.toFixed(0)} | ${worst.dimension.label} ${worst.ikm.toFixed(0)}` : "-";

  const items: { label: string; value: ReactNode; hint: string; icon: ReactNode; blinkColor?: string }[] = [
    {
      label: "Total Responden",
      value: answered.toLocaleString("id-ID"),
      hint: `${units} unit terlayani`,
      icon: <Icon path="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2 M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8 M23 21v-2a4 4 0 0 0-3-3.87 M16 3.13a4 4 0 0 1 0 7.75" bg="#6366f1" />,
      blinkColor: "#6366f1",
    },
    {
      label: "Indeks Kepuasan (IKM)",
      value: overall.ikm.toFixed(2),
      hint: `Mutu ${overall.grade.letter} · ${overall.grade.label}`,
      icon: <Icon path="M12 2a10 10 0 1 0 10 10h-2a8 8 0 1 1-8-8z M12 6v6l4 2" bg={overall.grade.color} />,
      blinkColor: overall.grade.color,
    },
    {
      label: "Responden Puas",
      value: `${puasPct}%`,
      hint: "Penilaian Baik & Sangat Baik",
      icon: <Icon path="M14 9V5a3 3 0 0 0-6 0v4 M5 9h14l1 12H4z" bg="#10b981" />,
      blinkColor: "#10b981",
    },
    {
      label: "Rata-rata Penilaian",
      value: overall.avg.toFixed(2),
      hint: `Skala 1–4 · Tertinggi ${bestWorstHint}`,
      icon: <Icon path="M3 3v18h18 M7 14l4-4 3 3 5-6" bg="#0ea5e9" />,
      blinkColor: "#0ea5e9",
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((it) => (
        <div
          key={it.label}
          className="group rounded-2xl glass-card p-5 hover:shadow-lg transition-all duration-300 relative overflow-hidden hover:-translate-y-0.5"
        >
          <div className="flex items-center gap-4">
            {it.icon}
            <div className="min-w-0">
              <div
                className="text-2xl font-bold tracking-tight animate-soft-blink"
                style={{ color: it.blinkColor }}
              >
                {it.value}
              </div>
              <div className="text-xs font-medium text-slate-500">{it.label}</div>
              <div className="mt-0.5 text-[11px] text-slate-400">{it.hint}</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
