import Papa from "papaparse";

/* ------------------------------------------------------------------ *
 *  SKM RSUD MIMIKA — Data Processing & IKM Calculation Core
 * ------------------------------------------------------------------ */

/** Live published Google Sheet (CSV endpoint). The dashboard always
 *  re-fetches this URL, so it stays in sync with the source sheet. */
export const SHEET_CSV_URL = import.meta.env.VITE_SHEET_CSV_URL || "";

/** Raw column indices inside the published CSV. */
export const COL = {
  timestamp: 0,
  tanggal: 1,
  nama: 2,
  gender: 3,
  usia: 4,
  pendidikan: 5,
  pekerjaan: 6,
  unit: 7,
  saran: 26,
  gmaps: 27,
} as const;

export interface Dimension {
  id: number;
  /** CSV column index holding the Likert answer for this dimension */
  col: number;
  /** Short label used on charts */
  label: string;
  /** Full survey question */
  question: string;
  /** PermenPAN-RB "unsur pelayanan" */
  unsur: string;
}

/** The 9 standard "Unsur Pelayanan" (PermenPAN-RB) dimensions. */
export const DIMENSIONS: Dimension[] = [
  {
    id: 1,
    col: 8,
    label: "Persyaratan",
    unsur: "Persyaratan",
    question:
      "Kesesuaian mengenai persyaratan administrasi yang diinformasikan dengan permintaan administrasi oleh petugas di bagian pendaftaran.",
  },
  {
    id: 2,
    col: 11,
    label: "Sistem & Prosedur",
    unsur: "Sistem, Mekanisme dan Prosedur",
    question:
      "Kemudahan untuk mendapatkan pelayanan (sistem, mekanisme, dan prosedur).",
  },
  {
    id: 3,
    col: 14,
    label: "Waktu Pelayanan",
    unsur: "Waktu Penyelesaian",
    question: "Kesesuaian ketepatan waktu pelayanan yang diberikan.",
  },
  {
    id: 4,
    col: 15,
    label: "Biaya / Tarif",
    unsur: "Biaya/Tarif",
    question: "Kesesuaian antara biaya yang dibayarkan dengan pelayanan yang diterima.",
  },
  {
    id: 5,
    col: 16,
    label: "Produk Pelayanan",
    unsur: "Produk Pelayanan",
    question:
      "Kesesuaian pelayanan antara yang tercantum dalam standar pelayanan dengan hasil yang diberikan.",
  },
  {
    id: 6,
    col: 17,
    label: "Kompetensi Petugas",
    unsur: "Kompetensi Pelaksana",
    question: "Kemampuan petugas dalam memberikan pelayanan.",
  },
  {
    id: 7,
    col: 20,
    label: "Sikap Petugas",
    unsur: "Perilaku Pelaksana",
    question: "Kesopanan dan keramahan petugas dalam memberikan pelayanan.",
  },
  {
    id: 8,
    col: 23,
    label: "Sarana & Prasarana",
    unsur: "Sarana dan Prasarana",
    question: "Kualitas sarana dan prasarana yang mendukung pelayanan.",
  },
  {
    id: 9,
    col: 25,
    label: "Penanganan Keluhan",
    unsur: "Penanganan Pengaduan, Saran dan Masukan",
    question: "Penanganan keluhan / saran / masukan yang diberikan.",
  },
];

export const LIKERT = [
  { value: 1, label: "Tidak Baik", short: "Tidak Baik", color: "#ef4444" },
  { value: 2, label: "Kurang Baik", short: "Kurang Baik", color: "#f59e0b" },
  { value: 3, label: "Baik", short: "Baik", color: "#3b82f6" },
  { value: 4, label: "Sangat Baik", short: "Sangat Baik", color: "#10b981" },
] as const;

/** Map a free-text Likert answer to a 1..4 value.
 *  The answer letters (a/b/c/d) encode the value directly; keywords are a
 *  secondary signal for labels that omit the letter. */
export function mapLikert(text: unknown): number | null {
  if (text == null) return null;
  const t = String(text).trim();
  if (!t) return null;
  if (/^a[).]/i.test(t)) return 1; // a → Tidak Baik
  if (/^b[).]/i.test(t)) return 2; // b → Kurang Baik
  if (/^c[).]/i.test(t)) return 3; // c → Baik
  if (/^d[).]/i.test(t)) return 4; // d → Sangat Baik
  if (/\bsangat\b/i.test(t)) return 4;
  if (/\bkurang\b/i.test(t)) return 2;
  if (/\btidak\b|\bburuk\b/i.test(t)) return 1;
  if (/(sesuai|mudah|tepat|mampu|sopan|ramah|baik|bersih)/i.test(t)) return 3;
  return null;
}

export interface Response {
  id: number;
  timestamp: string;
  date: Date | null;
  nama: string;
  gender: string;
  usia: string;
  pendidikan: string;
  pekerjaan: string;
  unit: string;
  values: (number | null)[]; // index aligned with DIMENSIONS
  saran: string;
  gmaps: string;
}

/** Parse the raw CSV text coming from the published sheet. */
export function parseSheet(csv: string): Response[] {
  const parsed = Papa.parse<string[]>(csv, {
    skipEmptyLines: "greedy",
  });
  const rows = parsed.data as unknown as string[][];
  if (!rows.length) return [];

  // The very first row is the sheet title banner; find the header row that
  // starts with "Timestamp".
  let headerIdx = rows.findIndex((r) => /timestamp/i.test(String(r[0] ?? "")));
  if (headerIdx === -1) headerIdx = 0;
  const dataRows = rows.slice(headerIdx + 1);

  const list: Response[] = [];
  dataRows.forEach((r, i) => {
    const values = DIMENSIONS.map((d) => mapLikert(r[d.col]));
    const rawDate = r[COL.tanggal] || r[COL.timestamp] || "";
    const date = parseDate(rawDate);
    list.push({
      id: i,
      timestamp: r[COL.timestamp] || "",
      date,
      nama: (r[COL.nama] || "").trim(),
      gender: normalizeGender(r[COL.gender]),
      usia: (r[COL.usia] || "").trim(),
      pendidikan: (r[COL.pendidikan] || "").trim(),
      pekerjaan: (r[COL.pekerjaan] || "").trim(),
      unit: (r[COL.unit] || "Lainnya").trim() || "Lainnya",
      values,
      saran: (r[COL.saran] || "").trim(),
      gmaps: (r[COL.gmaps] || "").trim(),
    });
  });
  return list.filter((r) => r.values.some((v) => v != null));
}

function normalizeGender(g: string): string {
  const t = (g || "").toLowerCase();
  if (t.includes("laki")) return "Laki-laki";
  if (t.includes("perempuan") || t.includes("wanita")) return "Perempuan";
  return g.trim() || "Tidak diisi";
}

/** Parse Indonesian date formats: dd/mm/yyyy [hh:mm:ss] */
function parseDate(raw: string): Date | null {
  if (!raw) return null;
  const t = raw.trim();
  const m = t.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})(?:[ ,]*(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (!m) return null;
  const [, dd, mm, yyyy, hh, min] = m;
  const date = new Date(
    Number(yyyy),
    Number(mm) - 1,
    Number(dd),
    hh ? Number(hh) : 0,
    min ? Number(min) : 0
  );
  return isNaN(date.getTime()) ? null : date;
}

export function formatDate(d: Date | null): string {
  if (!d) return "-";
  return d.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatDateTime(d: Date | null): string {
  if (!d) return "-";
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* ----------------------- IKM Calculation ------------------------ */

export interface DimensionStat {
  dimension: Dimension;
  /** average Likert value 1..4 (NRi) */
  avg: number;
  /** converted IKM value 25..100 */
  ikm: number;
  count: number;
  grade: Grade;
  distribution: number[]; // counts for values 1..4
}

export interface Grade {
  letter: "A" | "B" | "C" | "D";
  label: string;
  color: string;
}

export function gradeIkm(ikm: number): Grade {
  if (ikm >= 88.31) return { letter: "A", label: "Sangat Baik", color: "#10b981" };
  if (ikm >= 76.61) return { letter: "B", label: "Baik", color: "#3b82f6" };
  if (ikm >= 65.0) return { letter: "C", label: "Kurang Baik", color: "#f59e0b" };
  return { letter: "D", label: "Tidak Baik", color: "#ef4444" };
}

/** Compute per-dimension stats for a set of responses. */
export function computeDimensions(responses: Response[]): DimensionStat[] {
  return DIMENSIONS.map((dimension) => {
    let sum = 0;
    let count = 0;
    const distribution = [0, 0, 0, 0];
    for (const r of responses) {
      const v = r.values[dimension.id - 1];
      if (v != null) {
        sum += v;
        count += 1;
        distribution[v - 1] += 1;
      }
    }
    const avg = count ? sum / count : 0;
    const ikm = avg * 25;
    return {
      dimension,
      avg,
      ikm,
      count,
      grade: gradeIkm(ikm),
      distribution,
    };
  });
}

/** Overall IKM = average of dimension IKM values (equal weight 1/9). */
export function computeOverall(
  stats: DimensionStat[]
): { ikm: number; avg: number; grade: Grade } {
  const answered = stats.filter((s) => s.count > 0);
  const ikm = answered.length ? answered.reduce((a, s) => a + s.ikm, 0) / answered.length : 0;
  const avg = answered.length ? answered.reduce((a, s) => a + s.avg, 0) / answered.length : 0;
  return { ikm, avg, grade: gradeIkm(ikm) };
}

/* ----------------------- Aggregations --------------------------- */

export function groupCounts(
  responses: Response[],
  selector: (r: Response) => string
): { name: string; value: number }[] {
  const map = new Map<string, number>();
  for (const r of responses) {
    const key = (selector(r) || "Lainnya").trim() || "Lainnya";
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map.entries())
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value);
}

export interface TrendPoint {
  key: string; // yyyy-mm
  label: string; // "Jan 2024"
  ikm: number;
  grade: Grade;
  count: number;
}

export function computeTrend(responses: Response[]): TrendPoint[] {
  const buckets = new Map<string, Response[]>();
  for (const r of responses) {
    if (!r.date) continue;
    const key = `${r.date.getFullYear()}-${String(r.date.getMonth() + 1).padStart(2, "0")}`;
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key)!.push(r);
  }
  const out: TrendPoint[] = [];
  for (const [key, list] of buckets.entries()) {
    const stats = computeDimensions(list);
    const overall = computeOverall(stats);
    const [y, m] = key.split("-");
    const label = new Date(Number(y), Number(m) - 1, 1).toLocaleDateString("id-ID", {
      month: "short",
      year: "numeric",
    });
    out.push({ key, label, ikm: Math.round(overall.ikm * 10) / 10, grade: overall.grade, count: list.length });
  }
  return out.sort((a, b) => a.key.localeCompare(b.key));
}

export interface UnitIkm {
  unit: string;
  ikm: number;
  grade: Grade;
  count: number;
}

export function computeUnitIkm(responses: Response[]): UnitIkm[] {
  const units = groupCounts(responses, (r) => r.unit);
  return units
    .map(({ name, value }) => {
      const list = responses.filter((r) => (r.unit || "Lainnya") === name);
      const stats = computeDimensions(list);
      const overall = computeOverall(stats);
      return { unit: name, ikm: Math.round(overall.ikm * 10) / 10, grade: overall.grade, count: value };
    })
    .sort((a, b) => b.ikm - a.ikm);
}

/* ----------------------- Category & Advanced Analytics ------------------------ */

export function categorizeUnit(unit: string): "Gawat Darurat" | "Rawat Inap" | "Rawat Jalan" | "Penunjang / Lainnya" {
  const u = (unit || "").toLowerCase();
  if (u.includes("ird") || u.includes("igd") || u.includes("bersalin") || u.includes("darurat")) {
    return "Gawat Darurat";
  }
  if (u.includes("bangsal") || u.includes("inap") || u.includes("icu") || u.includes("interna") || u.includes("pipit") || u.includes("cenderawasih") || u.includes("elang") || u.includes("kakatua") || u.includes("bedah")) {
    return "Rawat Inap";
  }
  if (u.includes("poli") || u.includes("jalan") || u.includes("rawat jalan")) {
    return "Rawat Jalan";
  }
  return "Penunjang / Lainnya";
}

export interface CategoryIkm {
  category: string;
  ikm: number;
  grade: Grade;
  count: number;
  stats: DimensionStat[];
}

export function computeCategoryIkm(responses: Response[]): CategoryIkm[] {
  const categories = ["Gawat Darurat", "Rawat Inap", "Rawat Jalan", "Penunjang / Lainnya"];
  return categories
    .map((cat) => {
      const list = responses.filter((r) => categorizeUnit(r.unit) === cat);
      const stats = computeDimensions(list);
      const overall = computeOverall(stats);
      return {
        category: cat,
        ikm: Math.round(overall.ikm * 10) / 10,
        grade: overall.grade,
        count: list.length,
        stats,
      };
    })
    .filter((c) => c.count > 0);
}

/* ----------------------- Word Mining / Keyword Extraction ------------------------ */

export interface KeywordFreq {
  word: string;
  count: number;
  sentiment: "positive" | "negative" | "neutral";
}

const STOPWORDS = new Set([
  "dan", "yang", "di", "ke", "dari", "untuk", "pada", "adalah", "ini", "itu", "dengan", "saya",
  "kami", "akan", "bisa", "sudah", "ada", "tidak", "kurang", "sangat", "lebih", "agar", "atau",
  "oleh", "harus", "mohon", "silahkan", "tolong", "bapak", "ibu", "pasien", "rsud", "mimika", "rumah", "sakit"
]);

export function extractKeywords(responses: Response[]): KeywordFreq[] {
  const counts = new Map<string, { count: number; pos: number; neg: number }>();

  const positiveWords = ["baik", "puas", "memuaskan", "sopan", "ramah", "terima kasih", "pertahankan", "mantap", "bagus", "mampu", "cepat", "nyaman", "bersih"];
  const negativeWords = ["nyamuk", "tambah", "perawat", "dokter", "antri", "pendaftaran", "berbelit", "rujukan", "ruangan", "lama", "lambat", "kurang", "keluhan", "penunjuk"];

  for (const r of responses) {
    const text = (r.saran + " " + r.gmaps).toLowerCase();
    if (!text.trim() || text.trim() === "-") continue;

    // Standardize & extract n-grams / words
    const clean = text.replace(/[^a-z0-9\s]/gi, " ");
    const words = clean.split(/\s+/).filter((w) => w.length > 2 && !STOPWORDS.has(w));

    for (const w of words) {
      if (!counts.has(w)) counts.set(w, { count: 0, pos: 0, neg: 0 });
      const item = counts.get(w)!;
      item.count += 1;
      if (positiveWords.some((p) => w.includes(p))) item.pos += 1;
      if (negativeWords.some((n) => w.includes(n))) item.neg += 1;
    }
  }

  return Array.from(counts.entries())
    .map(([word, { count, pos, neg }]) => {
      let sentiment: "positive" | "negative" | "neutral" = "neutral";
      if (pos > neg) sentiment = "positive";
      else if (neg > pos) sentiment = "negative";
      return { word, count, sentiment };
    })
    .filter((k) => k.count >= 2)
    .sort((a, b) => b.count - a.count)
    .slice(0, 25);
}

/* ----------------------- Priorities & Action Plans ------------------------ */

export interface PriorityAction {
  dimension: Dimension;
  ikm: number;
  grade: Grade;
  priority: "Tinggi (Prioritas Utama)" | "Sedang (Pengembangan)" | "Rendah (Pertahankan)";
  recommendation: string;
}

export function computePriorities(stats: DimensionStat[]): PriorityAction[] {
  return stats.map((s) => {
    let priority: PriorityAction["priority"] = "Rendah (Pertahankan)";
    let recommendation = "Pertahankan kualitas pelayanan yang sudah optimal.";

    if (s.ikm < 76.61) {
      priority = "Tinggi (Prioritas Utama)";
    } else if (s.ikm < 88.31) {
      priority = "Sedang (Pengembangan)";
    }

    switch (s.dimension.id) {
      case 1:
        recommendation =
          s.ikm < 76.61
            ? "Penyederhanaan syarat administrasi & sosialisasi transparan alur pendaftaran."
            : "Optimalkan penyampaian informasi syarat pendaftaran via banner / digital display.";
        break;
      case 2:
        recommendation =
          s.ikm < 76.61
            ? "Integrasikan pendaftaran online dan percepat rujukan BPJS agar pasien tidak antre lama."
            : "Sosialisasi pendaftaran online RSUD Mimika secara masif.";
        break;
      case 3:
        recommendation =
          s.ikm < 76.61
            ? "Evaluasi jam praktik dokter & pangkas waktu tunggu di IGD serta rawat jalan."
            : "Monitor ketepatan waktu pelayanan dokter di poliklinik.";
        break;
      case 4:
        recommendation = "Kejelasan rincian biaya & keterbukaan informasi jaminan kesehatan.";
        break;
      case 5:
        recommendation = "Kesesuaian SOP pelayanan medis dan kecukupan stok obat/alkes.";
        break;
      case 6:
        recommendation =
          s.ikm < 76.61
            ? "Penambahan personel perawat/tenaga medis di IGD dan pelatihan kompetensi berkala."
            : "Pertahankan ketepatan diagnosa dan kecakapan penanganan medis.";
        break;
      case 7:
        recommendation = "Pelatihan hospitality, senyum, sapa, salam untuk petugas pendaftaran & garda depan.";
        break;
      case 8:
        recommendation =
          s.ikm < 76.61
            ? "Perbaikan kenyamanan ruang tunggu, pendingin udara, pengasapan nyamuk, & penunjuk arah."
            : "Perawatan berkala fasilitas ruang tunggu & toilet bangsal.";
        break;
      case 9:
        recommendation = "Mekanisme pengaduan cepat tanggap (Helpdesk / WhatsApp pengaduan resmi RSUD).";
        break;
    }

    return {
      dimension: s.dimension,
      ikm: Math.round(s.ikm * 10) / 10,
      grade: s.grade,
      priority,
      recommendation,
    };
  }).sort((a, b) => a.ikm - b.ikm);
}


/** Fetch + parse the live sheet. `noCache` adds a cache-busting param. */
export async function fetchSheet(): Promise<{ responses: Response[]; raw: string }> {
  const url = `${SHEET_CSV_URL}&_=${Date.now()}`;
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) throw new Error(`Gagal mengambil data (${res.status})`);
  const csv = await res.text();
  return { responses: parseSheet(csv), raw: csv };
}
