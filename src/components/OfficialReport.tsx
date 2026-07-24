import { useMemo, useState } from "react";
import type { DimensionStat, Grade, Response } from "../lib/skm";
import { computePriorities, computeCategoryIkm } from "../lib/skm";
import { GradeBadge } from "./ui";

export function OfficialReport({
  responses,
  stats,
  overall,
}: {
  responses: Response[];
  stats: DimensionStat[];
  overall: { ikm: number; avg: number; grade: Grade };
}) {
  const [copied, setCopied] = useState(false);
  const priorities = useMemo(() => computePriorities(stats), [stats]);
  const categories = useMemo(() => computeCategoryIkm(responses), [responses]);

  const nowStr = new Date().toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  const generateSummaryText = () => {
    let text = `*LAPORAN HASIL SURVEI KEPUASAN MASYARAKAT (SKM)*\n*RSUD MIMIKA*\n`;
    text += `Tanggal Laporan: ${nowStr}\n`;
    text += `Total Responden: ${responses.length} orang\n\n`;
    text += `*NILAI IKM KESELURUHAN*: ${overall.ikm.toFixed(2)} (${overall.grade.label} - Mutu ${overall.grade.letter})\n`;
    text += `-------------------------------------------\n`;
    text += `*NILAI IKM PER UNSUR PELAYANAN*:\n`;
    stats.forEach((s) => {
      text += `- U${s.dimension.id} ${s.dimension.unsur}: ${s.ikm.toFixed(2)} (${s.grade.letter})\n`;
    });
    text += `\n*PRIORITAS PERBAIKAN UTAMA*:\n`;
    priorities
      .filter((p) => p.priority.startsWith("Tinggi"))
      .forEach((p) => {
        text += `• ${p.dimension.label} (IKM ${p.ikm}): ${p.recommendation}\n`;
      });
    text += `\n_Diberitahukan secara otomatis dari Dashboard SKM RSUD Mimika._`;
    return text;
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generateSummaryText());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Dokumen Laporan Resmi SKM PermenPAN-RB</h3>
          <p className="text-xs text-slate-500">
            Dapat dicetak langsung atau disalin untuk laporan ke jajaran direksi / Pemkab Mimika.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 shadow-sm hover:bg-slate-50"
          >
            <svg className="h-4 w-4 text-slate-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
              <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
            </svg>
            {copied ? "Tersalin ke Clipboard!" : "Salin Ringkasan Teks"}
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-indigo-700"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            Cetak / Download PDF
          </button>
        </div>
      </div>

      {/* Formal Printable Document Body */}
        <div className="mx-auto max-w-[900px] rounded-2xl border border-slate-200 bg-white p-8 shadow-md print:border-none print:shadow-none print:p-0 relative">
          <div className="absolute top-4 right-4 rounded-full bg-rose-600 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-lg">
            TERENKRIPSI · DATA TERLINDUNGI
          </div>
        {/* Hospital Header */}
        <div className="border-b-2 border-slate-800 pb-5 text-center">
          <div className="flex items-center justify-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-600 text-xl font-black text-white">
              RS
            </div>
            <div className="text-left">
              <h1 className="text-xl font-black uppercase tracking-wide text-slate-900">
                RUMAH SAKIT UMUM DAERAH MIMIKA
              </h1>
              <p className="text-xs text-slate-600">
                Kabupaten Mimika, Provinsi Papua Tengah — Layanan Kesehatan Masyarakat
              </p>
            </div>
          </div>
          <div className="mt-4 bg-slate-900 py-1.5 text-center text-xs font-bold uppercase tracking-wider text-white">
            LAPORAN HASIL SURVEI KEPUASAN MASYARAKAT (SKM) PERMENPAN-RB NO. 14 TAHUN 2017
          </div>
        </div>

        {/* Metadata */}
        <div className="mt-6 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
          <div>
            <span className="font-semibold text-slate-500">Unit Pelayanan:</span> RSUD Mimika (Rawat Jalan, Rawat Inap, IGD)
          </div>
          <div>
            <span className="font-semibold text-slate-500">Tanggal Penyusunan:</span> {nowStr}
          </div>
          <div>
            <span className="font-semibold text-slate-500">Jumlah Sampel / Responden:</span> {responses.length} Responden
          </div>
          <div>
            <span className="font-semibold text-slate-500">Metode Pengolahan:</span> Pembobotan Rata-Rata Tertimbang (× 25)
          </div>
        </div>

        {/* Executive Summary Cards */}
        <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/50 p-5">
          <div className="flex items-center justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-indigo-700">NILAI INDEKS KEPUASAN MASYARAKAT (IKM)</span>
              <div className="mt-1 flex items-baseline gap-3">
                <span className="text-4xl font-extrabold text-slate-900">{overall.ikm.toFixed(2)}</span>
                <span className="text-sm font-semibold text-slate-600">dari Skala 100</span>
              </div>
            </div>
            <div className="text-right">
              <GradeBadge grade={overall.grade} size="lg" />
              <div className="mt-1 text-xs text-slate-500">Kinerja Pelayanan: <b>{overall.grade.label}</b></div>
            </div>
          </div>
        </div>

        {/* Section 1: Nilai per Unsur */}
        <div className="mt-8">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-slate-800">
            1. Nilai Indeks per Unsur Pelayanan (9 Dimensi)
          </h2>
          <table className="mt-3 w-full border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 text-slate-700">
                <th className="border border-slate-200 px-3 py-2 text-center">No</th>
                <th className="border border-slate-200 px-3 py-2 text-left">Unsur Pelayanan (PermenPAN-RB)</th>
                <th className="border border-slate-200 px-3 py-2 text-center">Nilai Rata-Rata (NRR)</th>
                <th className="border border-slate-200 px-3 py-2 text-center">Nilai Terkonversi (IKM)</th>
                <th className="border border-slate-200 px-3 py-2 text-center">Mutu / Kinerja</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((s, idx) => (
                <tr key={s.dimension.id} className={idx % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                  <td className="border border-slate-200 px-3 py-2 text-center font-medium">U{s.dimension.id}</td>
                  <td className="border border-slate-200 px-3 py-2 font-medium text-slate-800">{s.dimension.unsur}</td>
                  <td className="border border-slate-200 px-3 py-2 text-center font-mono">{s.avg.toFixed(2)}</td>
                  <td className="border border-slate-200 px-3 py-2 text-center font-bold font-mono">{s.ikm.toFixed(2)}</td>
                  <td className="border border-slate-200 px-3 py-2 text-center">
                    <GradeBadge grade={s.grade} size="sm" />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Section 2: Hasil per Kategori Layanan */}
        <div className="mt-8">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-slate-800">
            2. Perbandingan Nilai IKM per Kategori Instalasi Layanan
          </h2>
          <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {categories.map((cat) => (
              <div key={cat.category} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="text-xs font-semibold text-slate-600">{cat.category}</div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-xl font-bold text-slate-900">{cat.ikm.toFixed(1)}</span>
                  <GradeBadge grade={cat.grade} size="sm" />
                </div>
                <div className="mt-1 text-[11px] text-slate-400">{cat.count} responden</div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 3: Rencana Aksi Perbaikan */}
        <div className="mt-8">
          <h2 className="border-b border-slate-200 pb-2 text-sm font-bold uppercase tracking-wide text-slate-800">
            3. Analisis Unsur Prioritas & Rencana Aksi Perbaikan
          </h2>
          <div className="mt-3 space-y-2">
            {priorities.map((p) => (
              <div key={p.dimension.id} className="rounded-xl border border-slate-200 bg-white p-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800">
                    U{p.dimension.id}. {p.dimension.unsur} ({p.dimension.label})
                  </span>
                  <span
                    className={`font-semibold ${
                      p.priority.startsWith("Tinggi")
                        ? "text-rose-600"
                        : p.priority.startsWith("Sedang")
                        ? "text-amber-600"
                        : "text-emerald-600"
                    }`}
                  >
                    {p.priority} · Skor {p.ikm}
                  </span>
                </div>
                <p className="mt-1 text-slate-600">
                  <b className="text-slate-700">Rekomendasi Tindak Lanjut:</b> {p.recommendation}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Signature Area */}
        <div className="mt-12 grid grid-cols-2 gap-8 text-center text-xs text-slate-700 print:mt-16">
          <div>
            <p>Mengetahui,</p>
            <p className="font-bold">Ketua Tim Penjaminan Mutu RSUD Mimika</p>
            <div className="h-16" />
            <p className="font-bold text-slate-900">( ________________________ )</p>
            <p className="text-[11px] text-slate-400">NIP. .........................................</p>
          </div>
          <div>
            <p>Tim Pengolah Data SKM,</p>
            <p className="font-bold">Tim Survei Kepuasan Masyarakat</p>
            <div className="h-16" />
            <p className="font-bold text-slate-900">( ________________________ )</p>
            <p className="text-[11px] text-slate-400">Tim SKM RSUD Mimika</p>
          </div>
        </div>
      </div>
    </div>
  );
}
