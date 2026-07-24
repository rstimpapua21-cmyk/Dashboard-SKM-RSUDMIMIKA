import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from "recharts";
import type { Grade } from "../lib/skm";

export function IkmGauge({
  ikm,
  grade,
}: {
  ikm: number;
  grade: Grade;
}) {
  const data = [{ name: "IKM", value: Math.max(0, Math.min(100, ikm)), fill: grade.color }];
  return (
    <div className="flex flex-col items-center">
      <div className="relative h-56 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RadialBarChart
            innerRadius="72%"
            outerRadius="100%"
            data={data}
            startAngle={220}
            endAngle={-40}
          >
            <PolarAngleAxis type="number" domain={[0, 100]} angleAxisId={0} tick={false} />
            <RadialBar
              background={{ fill: "#eef2f7" }}
              dataKey="value"
              cornerRadius={20}
              angleAxisId={0}
            />
          </RadialBarChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          {/* Animated Blinking / Pulsing Score Badge */}
          <div className="relative flex items-center justify-center">
            <span
              className="absolute -inset-2 rounded-full opacity-30 animate-beacon-ring"
              style={{ backgroundColor: grade.color }}
            />
            <span
              className="relative text-4xl font-extrabold tracking-tight animate-soft-blink"
              style={{ color: grade.color }}
            >
              {ikm.toFixed(2)}
            </span>
          </div>

          <span className="text-xs font-medium text-slate-400 mt-0.5">skala 0–100</span>

          <span
            className="mt-2 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-white shadow-md animate-soft-blink"
            style={{ backgroundColor: grade.color }}
          >
            <span className="h-2 w-2 rounded-full bg-white animate-ping" />
            Mutu {grade.letter} · {grade.label}
          </span>
        </div>
      </div>

      <div className="mt-3 grid w-full grid-cols-4 gap-1 text-center">
        {[
          { l: "A", r: "88.3+", c: "#10b981" },
          { l: "B", r: "76.6+", c: "#3b82f6" },
          { l: "C", r: "65+", c: "#f59e0b" },
          { l: "D", r: "<65", c: "#ef4444" },
        ].map((b) => (
          <div key={b.l} className="rounded-lg bg-slate-50 dark:bg-slate-800/60 py-1.5 transition">
            <div className="text-sm font-bold flex items-center justify-center gap-1" style={{ color: b.c }}>
              <span>{b.l}</span>
              {grade.letter === b.l && (
                <span className="h-1.5 w-1.5 rounded-full animate-ping" style={{ backgroundColor: b.c }} />
              )}
            </div>
            <div className="text-[10px] text-slate-400">{b.r}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
