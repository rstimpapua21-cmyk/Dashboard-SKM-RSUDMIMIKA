import { useState, useMemo } from "react";
import type { DimensionStat } from "../lib/skm";
import { DIMENSIONS, gradeIkm } from "../lib/skm";

export function TargetSimulator({ initialStats }: { initialStats: DimensionStat[] }) {
  const [targetIkm, setTargetIkm] = useState<number>(88.5); // Default target Mutu A
  const [adjustments, setAdjustments] = useState<Record<number, number>>({});

  const currentOverall = useMemo(() => {
    const total = initialStats.reduce((acc, s) => acc + s.ikm, 0);
    return initialStats.length ? total / initialStats.length : 0;
  }, [initialStats]);

  const simulatedStats = useMemo(() => {
    return initialStats.map((s) => {
      const delta = adjustments[s.dimension.id] ?? 0;
      const simIkm = Math.min(100, Math.max(25, s.ikm + delta));
      const simAvg = simIkm / 25;
      return {
        ...s,
        ikm: simIkm,
        avg: simAvg,
        grade: gradeIkm(simIkm),
      };
    });
  }, [initialStats, adjustments]);

  const simulatedOverall = useMemo(() => {
    const total = simulatedStats.reduce((acc, s) => acc + s.ikm, 0);
    return simulatedStats.length ? total / simulatedStats.length : 0;
  }, [simulatedStats]);

  const simulatedGrade = gradeIkm(simulatedOverall);
  const targetGrade = gradeIkm(targetIkm);

  const neededDiff = targetIkm - currentOverall;

  const handleSliderChange = (dimId: number, value: number) => {
    setAdjustments((prev) => ({ ...prev, [dimId]: value }));
  };

  const resetSim = () => setAdjustments({});

  const autoOptimize = () => {
    // Distribute needed delta proportionally to lowest scoring dimensions
    const gap = targetIkm - currentOverall;
    if (gap <= 0) return;

    const newAdj: Record<number, number> = {};
    // Give more focus to lower scoring dimensions
    initialStats.forEach((s) => {
      if (s.ikm < targetIkm) {
        const boost = Math.min(100 - s.ikm, (targetIkm - s.ikm) * 1.2 + gap);
        newAdj[s.dimension.id] = Math.round(boost * 10) / 10;
      } else {
        newAdj[s.dimension.id] = 0;
      }
    });
    setAdjustments(newAdj);
  };

  return (
    <div className="space-y-6">
      {/* Top Controls */}
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-br from-indigo-50/60 via-sky-50/40 to-white p-5 sm:grid-cols-3">
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">IKM Saat Ini</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{currentOverall.toFixed(2)}</span>
            <span className="text-xs font-bold text-slate-600">
              ({gradeIkm(currentOverall).label})
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">
            Target IKM Ideal
          </span>
          <div className="mt-1 flex items-center gap-2">
            <input
              type="number"
              min={50}
              max={100}
              step={0.5}
              value={targetIkm}
              onChange={(e) => setTargetIkm(Number(e.target.value))}
              className="w-24 rounded-lg border border-indigo-300 bg-white px-3 py-1 text-lg font-bold text-indigo-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <span className="text-xs font-bold" style={{ color: targetGrade.color }}>
              Mutu {targetGrade.letter} ({targetGrade.label})
            </span>
          </div>
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">IKM Hasil Simulasi</span>
          <div className="mt-1 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold" style={{ color: simulatedGrade.color }}>
              {simulatedOverall.toFixed(2)}
            </span>
            <span className="text-xs font-bold" style={{ color: simulatedGrade.color }}>
              {simulatedGrade.label}
            </span>
          </div>
        </div>
      </div>

      {/* Target Progress Bar & Optimizer button */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex-1 min-w-[200px]">
          <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
            <span>Progress Capaian Target</span>
            <span>
              {neededDiff > 0 ? `Butuh +${neededDiff.toFixed(2)} poin lagi` : "Target Sudah Tercapai! 🎉"}
            </span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${Math.min(100, (simulatedOverall / targetIkm) * 100)}%`,
                backgroundColor: simulatedGrade.color,
              }}
            />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={autoOptimize}
            className="rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            Simulasi Otomatis Target
          </button>
          <button
            onClick={resetSim}
            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Sliders per Dimension */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DIMENSIONS.map((d) => {
          const initS = initialStats.find((s) => s.dimension.id === d.id);
          const baseIkm = initS ? initS.ikm : 0;
          const adj = adjustments[d.id] ?? 0;
          const currentSim = Math.min(100, Math.max(25, baseIkm + adj));
          const currentG = gradeIkm(currentSim);

          return (
            <div key={d.id} className="rounded-xl border border-slate-200 bg-white p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="text-[11px] font-bold text-slate-400">U{d.id}</span>
                  <h4 className="text-xs font-bold text-slate-800">{d.label}</h4>
                </div>
                <div className="text-right">
                  <span className="text-sm font-extrabold" style={{ color: currentG.color }}>
                    {currentSim.toFixed(1)}
                  </span>
                  {adj !== 0 && (
                    <span className="ml-1 text-[11px] font-semibold text-indigo-600">
                      ({adj > 0 ? `+${adj.toFixed(1)}` : adj.toFixed(1)})
                    </span>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <input
                  type="range"
                  min={-15}
                  max={25}
                  step={0.5}
                  value={adj}
                  onChange={(e) => handleSliderChange(d.id, Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] text-slate-400">
                  <span>Awal: {baseIkm.toFixed(1)}</span>
                  <span>Maks: 100</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
