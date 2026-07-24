import type { ReactNode } from "react";

export function Card({
  children,
  className = "",
  title,
  subtitle,
  action,
  glass = true,
  noPad = false,
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  action?: ReactNode;
  glass?: boolean;
  noPad?: boolean;
}) {
  return (
    <section
      className={`rounded-2xl shadow-lg shadow-slate-200/20 dark:shadow-none transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5 ${
        glass ? "glass-card" : "border border-[var(--card-border)] bg-white dark:bg-[#0f172a]/95"
      } ${className}`}
    >
      {(title || action) && (
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200/60 dark:border-slate-700/60 px-5 py-4">
          <div>
            {title && <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 tracking-tight">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      <div className={noPad ? "" : "p-5"}>{children}</div>
    </section>
  );
}

export function GradeBadge({
  grade,
  size = "sm",
  pulse = false,
}: {
  grade: { letter: string; label: string; color: string };
  size?: "sm" | "md" | "lg";
  pulse?: boolean;
}) {
  const pad =
    size === "lg"
      ? "px-3.5 py-1.5 text-sm"
      : size === "md"
      ? "px-2.5 py-1 text-xs"
      : "px-2.5 py-0.5 text-[11px]";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-bold shadow-xs ${pad} transition hover:scale-105`}
      style={{ backgroundColor: `${grade.color}16`, color: grade.color }}
    >
      {pulse && (
        <span
          className="h-2 w-2 rounded-full animate-ping shrink-0"
          style={{ backgroundColor: grade.color }}
        />
      )}
      <span
        className={`inline-flex h-5 w-5 items-center justify-center rounded-full text-[10px] font-extrabold text-white shadow-sm`}
        style={{ backgroundColor: grade.color }}
      >
        {grade.letter}
      </span>
      {grade.label}
    </span>
  );
}

export function Stat({
  label,
  value,
  hint,
  icon,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-4">
      {icon && <div className="shrink-0">{icon}</div>}
      <div className="min-w-0">
        <div className="text-2xl font-extrabold tracking-tighter text-[var(--text-main)]">{value}</div>
        <div className="text-[11px] font-bold text-[var(--text-sub)]">{label}</div>
        {hint && <div className="mt-0.5 text-[10px] font-medium text-[var(--text-muted)]">{hint}</div>}
      </div>
    </div>
  );
}
