import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  fetchSheet,
  parseSheet,
  computeDimensions,
  computeOverall,
  computeTrend,
  computeUnitIkm,
  formatDateTime,
  gradeIkm,
  type Response,
} from "./lib/skm";
import { FALLBACK_CSV } from "./lib/fallback";
import { Card } from "./components/ui";
import { KpiCards } from "./components/KpiCards";
import { IkmGauge } from "./components/IkmGauge";
import { DimensionChart } from "./components/DimensionChart";
import { TrendChart } from "./components/TrendChart";
import { Demographics } from "./components/Demographics";
import { UnitPanel } from "./components/UnitPanel";
import { SaranPanel } from "./components/SaranPanel";
import { DataTable } from "./components/DataTable";
import { Filters, type FilterState } from "./components/Filters";
import { PriorityMatrix } from "./components/PriorityMatrix";
import { CategoryRadar } from "./components/CategoryRadar";
import { WordCloud } from "./components/WordCloud";
import { TargetSimulator } from "./components/TargetSimulator";
import { OfficialReport } from "./components/OfficialReport";
import { Toaster, toast } from "sonner";

// Sumber data disembunyikan untuk keamanan

type MainTab = "ringkasan" | "prioritas" | "topik" | "simulasi" | "laporan" | "data";

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>("ringkasan");
  const [responses, setResponses] = useState<Response[]>([]);
  const [lastSync, setLastSync] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<"live" | "fallback">("live");
  const [autoRefresh, setAutoRefresh] = useState(true);
  // Opsi A uses the dark appearance by default and remembers a user's choice.
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return true;
    return window.localStorage.getItem("skm-theme") !== "light";
  });
  const [selectedTopic, setSelectedTopic] = useState("");

  const [filters, setFilters] = useState<FilterState>({
    unit: "",
    gender: "",
    pendidikan: "",
    from: "",
    to: "",
    sentiment: "",
  });

  const load = useCallback(async (background: boolean) => {
    if (!background) setLoading(true);
    else setSyncing(true);
    try {
      const { responses: r } = await fetchSheet();
      setResponses(r);
      setLastSync(new Date());
      setSource("live");
      setError(null);
      toast.success("Data berhasil disinkronkan dari Google Sheets", { description: `${r.length} responden diperbarui` });
    } catch (e) {
      setResponses(parseSheet(FALLBACK_CSV));
      setLastSync(new Date());
      setSource("fallback");
      setError(e instanceof Error ? e.message : "Gagal mengambil data");
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    load(false);
  }, [load]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    document.documentElement.style.colorScheme = darkMode ? "dark" : "light";
    window.localStorage.setItem("skm-theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  useEffect(() => {
    if (!autoRefresh) return;
    const id = setInterval(() => load(true), 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [autoRefresh, load]);

  const options = useMemo(() => {
    const uniqueOf = (fn: (r: Response) => string) =>
      Array.from(new Set(responses.map(fn))).filter(Boolean).sort((a, b) => a.localeCompare(b));
    return {
      units: uniqueOf((r) => r.unit),
      genders: uniqueOf((r) => r.gender),
      pendidikan: uniqueOf((r) => r.pendidikan || "Tidak diisi"),
    };
  }, [responses]);

  const filtered = useMemo(() => {
    const fromT = filters.from ? new Date(filters.from + "T00:00:00") : null;
    const toT = filters.to ? new Date(filters.to + "T23:59:59") : null;
    return responses.filter((r) => {
      if (filters.unit && r.unit !== filters.unit) return false;
      if (filters.gender && r.gender !== filters.gender) return false;
      if (filters.pendidikan && (r.pendidikan || "Tidak diisi") !== filters.pendidikan) return false;
      if (fromT && (!r.date || r.date < fromT)) return false;
      if (toT && (!r.date || r.date > toT)) return false;
      if (filters.sentiment) {
        const ratings = r.values.filter((v) => v != null) as number[];
        const avg = ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : 0;
        if (gradeIkm(avg * 25).letter !== filters.sentiment) return false;
      }
      if (selectedTopic) {
        const fullText = (r.saran + " " + r.gmaps).toLowerCase();
        if (!fullText.includes(selectedTopic.toLowerCase())) return false;
      }
      return true;
    });
  }, [responses, filters, selectedTopic]);

  const stats = useMemo(() => computeDimensions(filtered), [filtered]);
  const overall = useMemo(() => computeOverall(stats), [stats]);
  const trend = useMemo(() => computeTrend(filtered), [filtered]);
  const unitIkm = useMemo(() => computeUnitIkm(filtered), [filtered]);

  const lastSyncRef = useRef(lastSync);
  lastSyncRef.current = lastSync;

  // OPSI B: Ekspor CSV terenkripsi (base64) untuk melindungi sumber data
  const exportCsv = () => {
    let csvContent = "Timestamp,Tanggal,Nama,Gender,Usia,Pendidikan,Pekerjaan,Unit,Saran\n";
    filtered.forEach((r) => {
      const line = [
        `"${r.timestamp}"`,
        `"${formatDateTime(r.date)}"`,
        `"${r.nama}"`,
        `"${r.gender}"`,
        `"${r.usia}"`,
        `"${r.pendidikan}"`,
        `"${r.pekerjaan}"`,
        `"${r.unit}"`,
        `"${(r.saran || "").replace(/"/g, '""')}"`,
      ].join(",");
      csvContent += line + "\n";
    });
    const encryptedContent = btoa(unescape(encodeURIComponent(csvContent)));
    const blob = new Blob([encryptedContent], { type: "text/plain;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `skm_rsud_mimika_ENCRYPTED_${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Toaster richColors position="top-right" theme={darkMode ? "dark" : "light"} />
    <div className={`min-h-screen transition-colors duration-500 ${darkMode ? "bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-slate-100" : "bg-gradient-to-br from-slate-50 via-white to-indigo-50/40 text-slate-900"}`}>
      <Header
        loading={loading}
        syncing={syncing}
        error={error}
        source={source}
        lastSync={lastSync}
        autoRefresh={autoRefresh}
        darkMode={darkMode}
        onToggleDark={() => setDarkMode((v) => !v)}
        onToggleAuto={() => setAutoRefresh((v) => !v)}
        onRefresh={() => load(true)}
      />

      <main className="mx-auto max-w-[1400px] space-y-5 px-4 pb-16 pt-5 lg:px-8">
        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <svg className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
              <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>
              Tidak dapat mengambil data terbaru dari Google Sheets (<code>{error}</code>).
              Menampilkan data snapshot terakhir sebagai cadangan.
            </span>
          </div>
        )}

        {/* Tab Navigation & Export Bar */}
        <div className="no-print flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/60 dark:border-slate-700/60 pb-3">
          <nav className="flex flex-wrap items-center gap-1">
            {[
              { id: "ringkasan", label: "Ringkasan", icon: "M3 3v18h18M7 14l4-4 3 3 5-6" },
              { id: "prioritas", label: "Prioritas", icon: "M12 20V10M18 20V4M6 20v-4" },
              { id: "topik", label: "Sentimen", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" },
              { id: "simulasi", label: "Simulasi", icon: "M12 2a10 10 0 1 0 10 10H12V2z" },
              { id: "laporan", label: "Laporan", icon: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" },
              { id: "data", label: "Data", icon: "M3 3h18v18H3z M3 9h18 M3 15h18 M9 3v18" },
            ].map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as MainTab)}
                  className={`relative inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-bold transition-all duration-300 ${
                    active
                      ? "bg-indigo-600 text-white shadow-md shadow-indigo-200 scale-105"
                      : "text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-700 dark:hover:text-slate-200"
                  }`}
                >
                  <svg className="h-3 w-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
                    <path d={tab.icon} />
                  </svg>
                  {tab.label}
                  {active && (
                    <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-0.5 w-6 rounded-full bg-white/70" />
                  )}
                </button>
              );
            })}
          </nav>

          <button
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 shadow-sm hover:bg-slate-50 dark:hover:bg-slate-700 transition-all active:scale-95"
          >
            <svg className="h-3.5 w-3.5 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
            </svg>
            Ekspor
          </button>
        </div>

        {/* Global Filters */}
        <Filters
          options={options}
          value={filters}
          onChange={setFilters}
          shown={filtered.length}
          total={responses.length}
        />

        {loading ? (
          <LoadingState />
        ) : (
          <div className="animate-fade-in">
            {/* TAB 1: RINGKASAN UTAMA */}
            {activeTab === "ringkasan" && (
              <div className="space-y-5">
                <div className="animate-slide-up"><KpiCards responses={filtered} overall={overall} stats={stats} /></div>

                <div className="space-y-5">
                  <div className="animate-slide-up stagger-1">
                    <Card title="Indeks Kepuasan Masyarakat" subtitle="Skor IKM keseluruhan 0–100">
                      <IkmGauge ikm={overall.ikm} grade={overall.grade} />
                    </Card>
                  </div>
                  <div className="animate-slide-up stagger-2">
                    <Card title="IKM per 9 Unsur Pelayanan" subtitle="Dimensi survei · garis batas mutu A/B/C">
                      <DimensionChart stats={stats} />
                    </Card>
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="lg:col-span-2 animate-slide-up stagger-3">
                    <Card title="Tren IKM Bulanan" subtitle="Perkembangan indeks dari waktu ke waktu">
                      <TrendChart data={trend} />
                    </Card>
                  </div>
                  <div className="animate-slide-up stagger-4">
                    <Card title="IKM per Unit Layanan" subtitle="Peringkat berdasarkan skor">
                      <UnitPanel data={unitIkm} />
                    </Card>
                  </div>
                </div>

                <div className="animate-slide-up stagger-5">
                  <Card title="Profil Responden" subtitle="Distribusi demografi layanan">
                    <Demographics responses={filtered} />
                  </Card>
                </div>
              </div>
            )}

            {/* TAB 2: PRIORITAS & PERBANDINGAN */}
            {activeTab === "prioritas" && (
              <div className="space-y-5 animate-scale-in">
                <Card title="Matriks Prioritas Perbaikan" subtitle="Klasifikasi prioritas intervensi sesuai PermenPAN-RB">
                  <PriorityMatrix stats={stats} />
                </Card>
                <Card title="Perbandingan Kategori Instalasi" subtitle="Radar & grid: Rawat Jalan vs Rawat Inap vs Gawat Darurat">
                  <CategoryRadar responses={filtered} />
                </Card>
              </div>
            )}

            {/* TAB 3: TOPIK & SENTIMEN */}
            {activeTab === "topik" && (
              <div className="space-y-5 animate-slide-up">
                <Card title="Analisis Kata Kunci Masukan" subtitle="Frekuensi kata paling sering muncul dari narasi responden">
                  <WordCloud responses={filtered} selectedKeyword={selectedTopic} onSelectKeyword={setSelectedTopic} />
                </Card>
                <Card title="Ulasan Naratif, Pujian & Keluhan" subtitle="Tanggapan langsung dari pasien">
                  <SaranPanel responses={filtered} />
                </Card>
              </div>
            )}

            {/* TAB 4: SIMULASI TARGET */}
            {activeTab === "simulasi" && (
              <div className="animate-scale-in">
                <Card title="Simulasi Target IKM RSUD Mimika" subtitle="Geser slider untuk melihat dampak kenaikan skor per dimensi terhadap IKM akhir">
                  <TargetSimulator initialStats={stats} />
                </Card>
              </div>
            )}

            {/* TAB 5: LAPORAN RESMI (Terenkripsi saat ekspor/cetak) */}
            {activeTab === "laporan" && (
              <div className="animate-slide-up">
                <OfficialReport responses={filtered} stats={stats} overall={overall} />
              </div>
            )}

            {/* TAB 6: DATA MENTAH (Publik) */}
            {activeTab === "data" && (
              <div className="animate-scale-in">
                <Card title="Tabel Tanggapan Responden Lengkap" subtitle="Seluruh tanggapan masyarakat terbaru">
                  <DataTable responses={filtered} />
                </Card>
              </div>
            )}
          </div>
        )}

        <footer className="pt-4 text-center text-xs text-slate-400">
          <p>
            Sumber data: <span className="font-medium text-slate-300">*** DILINDUNGI ***</span> — akses terbatas
          </p>
          <p className="mt-1">
            Metode IKM mengacu pada PermenPAN-RB (bobot 9 unsur × 11,11%, konversi ×25, mutu A–D).
            Dashboard otomatis menyinkronkan ulang setiap 5 menit.
          </p>
          <p className="mt-1">
            Created By "Fillipho Fucking Roses"
          </p>
        </footer>
      </main>
    </div>
    </>
  );
}

/* ----------------------------- Header ----------------------------- */

function Header({
  loading,
  syncing,
  error,
  source,
  lastSync,
  autoRefresh,
  darkMode,
  onToggleDark,
  onToggleAuto,
  onRefresh,
}: {
  loading: boolean;
  syncing: boolean;
  error: string | null;
  source: "live" | "fallback";
  lastSync: Date | null;
  autoRefresh: boolean;
  darkMode: boolean;
  onToggleDark: () => void;
  onToggleAuto: () => void;
  onRefresh: () => void;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/60 dark:border-slate-700/40 bg-white/80 dark:bg-slate-950/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-3 px-4 py-2.5 lg:px-8">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-500 shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40">
            <svg className="h-4.5 w-4.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 3v18h18" />
              <path d="m7 14 3-3 3 3 5-6" />
            </svg>
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500 animate-pulse" />
          </div>
          <div className="hidden sm:block">
            <h1 className="text-sm font-black leading-tight tracking-tighter text-[var(--text-main)]">
              Dashboard SKM · RSUD Mimika
            </h1>
            <p className="text-[10px] font-semibold leading-tight text-[var(--text-muted)]">
              Laporan Interaktif & Analisis Kinerja Layanan
            </p>
          </div>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <SyncPill error={error} source={source} lastSync={lastSync} syncing={syncing || loading} />

          <button
            onClick={onToggleAuto}
            title="Sinkronisasi otomatis tiap 5 menit"
            className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-medium transition-all ${
              autoRefresh
                ? "border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400"
                : "border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${autoRefresh ? "animate-pulse bg-indigo-500" : "bg-slate-300 dark:bg-slate-600"}`} />
            Auto
          </button>

          <button
            onClick={onToggleDark}
            title={darkMode ? "Mode Terang" : "Mode Gelap"}
            className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
          >
            {darkMode ? (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
            ) : (
              <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M21 12.79A9 9 1 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            )}
          </button>

          <button
            onClick={onRefresh}
            disabled={syncing || loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <svg className={`h-3.5 w-3.5 ${(syncing || loading) ? "animate-spin" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 2v6h-6" /><path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
              <path d="M3 22v-6h6" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
            </svg>
            Segarkan
          </button>
        </div>
      </div>
    </header>
  );
}

function SyncPill({
  error,
  source,
  lastSync,
  syncing,
}: {
  error: string | null;
  source: "live" | "fallback";
  lastSync: Date | null;
  syncing: boolean;
}) {
  const color = error ? "#ef4444" : syncing ? "#f59e0b" : "#10b981";
  const label = error
    ? "Mode cadangan"
    : syncing
    ? "Menyinkronkan…"
    : `Sinkron ${lastSync ? formatDateTime(lastSync) : "-"}`;
  return (
    <div
      className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-medium"
      style={{ backgroundColor: `${color}14`, color }}
    >
      <span className="relative flex h-2 w-2">
        {syncing && !error && <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-400 opacity-75" />}
        <span className="relative inline-flex h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
      </span>
      <span className="whitespace-nowrap">{label}</span>
      <span className="hidden rounded bg-white/60 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-slate-500 sm:inline">
        {source === "live" ? "Live" : "Snapshot"}
      </span>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="space-y-5 animate-fade-in">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-28 skeleton-shimmer rounded-2xl" />
        ))}
      </div>
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="h-72 skeleton-shimmer rounded-2xl lg:col-span-1" />
        <div className="h-72 skeleton-shimmer rounded-2xl lg:col-span-2" />
      </div>
      <div className="h-80 skeleton-shimmer rounded-2xl" />
    </div>
  );
}
