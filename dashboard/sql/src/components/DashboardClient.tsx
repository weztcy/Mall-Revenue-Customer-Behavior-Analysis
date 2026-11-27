"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
  ReferenceLine,
} from "recharts";
import {
  LayoutDashboard,
  TrendingUp,
  Building2,
  Users,
  Lightbulb,
  RotateCcw,
  ShoppingBag,
  Receipt,
  Package,
  Coins,
  Layers,
  AlertTriangle,
  CheckCircle2,
  ArrowUpDown,
  Calendar,
} from "lucide-react";

interface DashboardData {
  filtersApplied: {
    year: string;
    mall: string;
    category: string;
    gender: string;
    payment: string;
  };
  filterOptions: {
    malls: string[];
    categories: string[];
    payments: string[];
    years: string[];
    genders: string[];
  };
  kpis: {
    totalTransactions: number;
    totalUnits: number;
    totalRevenue: number;
    aov: number;
    medianOrderValue: number;
    avgBasketSize: number;
    avgAge: number;
    minDate: string;
    maxDate: string;
    top3RevSharePct: number;
    top3TxSharePct: number;
    yoy2122Pct: number | null;
    ytd2223Pct: number | null;
  };
  ytdComparison: Array<{
    year: string;
    revenue: number;
    transactions: number;
    units: number;
    aov: number;
  }>;
  monthlyTrends: Array<{
    yearMonth: string;
    year: number;
    isPartial2023: boolean;
    revenue: number;
    transactions: number;
    units: number;
    aov: number;
  }>;
  mallPerformance: Array<{
    mall: string;
    transactions: number;
    totalUnits: number;
    revenue: number;
    revSharePct: number;
    cumRevPct: number;
    aov: number;
    avgBasketSize: number;
    yoy2122Pct: number | null;
    topCategory: string;
  }>;
  categoryPerformance: Array<{
    category: string;
    transactions: number;
    txSharePct: number;
    totalUnits: number;
    revenue: number;
    revSharePct: number;
    unitPrice: number;
    aov: number;
    avgBasketSize: number;
  }>;
  demographicSegments: Array<{
    ageGroup: string;
    gender: string;
    transactions: number;
    revenue: number;
    aov: number;
  }>;
  paymentAnalysis: Array<{
    paymentMethod: string;
    transactions: number;
    txSharePct: number;
    revenue: number;
    revSharePct: number;
    aov: number;
  }>;
  paymentBySpendTier: Array<{
    spendTier: string;
    paymentMethod: string;
    transactions: number;
    tierSharePct: number;
    revenue: number;
  }>;
  basketTiers: Array<{
    quantity: number;
    basketTier: string;
    transactions: number;
    txSharePct: number;
    revenue: number;
    revSharePct: number;
  }>;
  dayOfWeek: Array<{
    dayNum: number;
    dayName: string;
    isWeekend: boolean;
    transactions: number;
    revenue: number;
    aov: number;
  }>;
}

const fmtInt = (v: number) =>
  new Intl.NumberFormat("id-ID", { maximumFractionDigits: 0 }).format(v);

const fmtDec = (v: number, digits = 2) =>
  new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(v);

const fmtCompact = (v: number) => {
  if (v >= 1_000_000) return `${fmtDec(v / 1_000_000, 2)} Jt`;
  if (v >= 1_000) return `${fmtDec(v / 1_000, 1)} Rb`;
  return fmtDec(v, 0);
};

const NAV_ITEMS = [
  { id: "ringkasan", label: "Ringkasan Eksekutif", icon: LayoutDashboard },
  { id: "tren", label: "Tren & Kinerja YTD", icon: TrendingUp },
  { id: "mal-kategori", label: "Mal & Kategori", icon: Building2 },
  { id: "demografi", label: "Demografi & Pembayaran", icon: Users },
  { id: "wawasan", label: "Wawasan & Rekomendasi", icon: Lightbulb },
];

const PAYMENT_COLORS: Record<string, string> = {
  Cash: "#38bdf8",
  "Credit Card": "#818cf8",
  "Debit Card": "#10b981",
};

export default function DashboardClient({
  initialData,
}: {
  initialData: DashboardData;
}) {
  const [data, setData] = useState<DashboardData>(initialData);
  const [filters, setFilters] = useState(initialData.filtersApplied);
  const [loading, setLoading] = useState(false);
  const [activeNav, setActiveNav] = useState("ringkasan");
  const [mallSortKey, setMallSortKey] = useState<
    "revenue" | "transactions" | "aov" | "yoy2122Pct"
  >("revenue");
  const [mallSortAsc, setMallSortAsc] = useState(false);

  const fetchFiltered = useCallback(
    async (nextFilters: DashboardData["filtersApplied"]) => {
      setLoading(true);
      try {
        const qs = new URLSearchParams(nextFilters).toString();
        const res = await fetch(`/api/dashboard?${qs}`);
        if (res.ok) {
          const json: DashboardData = await res.json();
          setData(json);
        }
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const updateFilter = (
    key: keyof DashboardData["filtersApplied"],
    value: string
  ) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    void fetchFiltered(next);
  };

  const resetFilters = () => {
    const base = {
      year: "all",
      mall: "all",
      category: "all",
      gender: "all",
      payment: "all",
    };
    setFilters(base);
    void fetchFiltered(base);
  };

  useEffect(() => {
    document.body.dataset.dashboardReady = "true";
  }, [data]);

  const demoChartData = useMemo(() => {
    const groups = ["18-25", "26-35", "36-45", "46-55", "56-69"];
    return groups.map((ageGroup) => {
      const fem = data.demographicSegments.find(
        (d) => d.ageGroup === ageGroup && d.gender === "Female"
      );
      const male = data.demographicSegments.find(
        (d) => d.ageGroup === ageGroup && d.gender === "Male"
      );
      return {
        ageGroup,
        Female: fem?.revenue ?? 0,
        Male: male?.revenue ?? 0,
        femaleAov: fem?.aov ?? 0,
        maleAov: male?.aov ?? 0,
        totalTx: (fem?.transactions ?? 0) + (male?.transactions ?? 0),
      };
    });
  }, [data.demographicSegments]);

  const sortedMalls = useMemo(() => {
    const copy = [...data.mallPerformance];
    copy.sort((a, b) => {
      const av = a[mallSortKey] ?? -999999;
      const bv = b[mallSortKey] ?? -999999;
      return mallSortAsc ? av - bv : bv - av;
    });
    return copy;
  }, [data.mallPerformance, mallSortKey, mallSortAsc]);

  const handleSort = (
    key: "revenue" | "transactions" | "aov" | "yoy2122Pct"
  ) => {
    if (mallSortKey === key) {
      setMallSortAsc(!mallSortAsc);
    } else {
      setMallSortKey(key);
      setMallSortAsc(false);
    }
  };

  const scrollToSection = (id: string) => {
    setActiveNav(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const hasActiveFilter = Object.values(filters).some((v) => v !== "all");

  return (
    <div className="min-h-screen flex bg-[#080d18] text-slate-100">
      {/* Sidebar penuh dari atas ke bawah agar bebas celah kosong */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 flex-col bg-[#0b1221] border-r border-slate-800/80">
        <div className="sticky top-0 flex flex-col justify-between min-h-screen p-5">
          <div className="space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-800/80">
              <div className="w-9 h-9 rounded-lg bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-semibold tracking-tight text-white">
                  Retail Intelligence
                </div>
                <div className="text-[11px] text-slate-400">
                  Portofolio 10 Pusat Perbelanjaan
                </div>
              </div>
            </div>

            <nav className="space-y-1">
              <div className="px-2.5 pb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Navigasi Analitik
              </div>
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors text-left ${
                      active
                        ? "bg-indigo-500/15 text-indigo-200 border border-indigo-500/30"
                        : "text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent"
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="rounded-xl bg-[#10192b] border border-slate-800/90 p-3.5 space-y-2.5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Konteks Sumber Data
              </div>
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="flex justify-between">
                  <span className="text-slate-400">Cakupan Data</span>
                  <span className="font-mono text-slate-200">
                    2021–2023
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Batas 2023</span>
                  <span className="font-mono text-amber-300">8 Mar 2023</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Struk</span>
                  <span className="font-mono text-slate-200">99.457</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Lokasi Mal</span>
                  <span className="font-mono text-slate-200">10 Mal</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Kategori</span>
                  <span className="font-mono text-slate-200">8 Kategori</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/70 text-[11px] text-slate-400 space-y-1">
            <div className="font-medium text-slate-300">
              Catatan Pelaporan
            </div>
            <p className="leading-relaxed">
              Seluruh nilai moneter menggunakan satuan mata uang transaksi sumber
              (asumsi TRY; tidak tertera pada metadata).
            </p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 px-5 py-5 lg:px-7 lg:py-6 space-y-5">
        {/* Header + Global Filters */}
        <header
          id="ringkasan"
          className="rounded-xl bg-[#10192b] border border-slate-800/90 p-5 space-y-4"
        >
          <div className="flex flex-col xl:flex-row xl:items-start xl:justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                  <Calendar className="w-3 h-3" />
                  Periode: {data.kpis.minDate || "2021-01-01"} s.d.{" "}
                  {data.kpis.maxDate || "2023-03-08"}
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                  <CheckCircle2 className="w-3 h-3" />
                  Kualitas Data: 100% Lengkap
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-500/10 text-amber-300 border border-amber-500/25">
                  <AlertTriangle className="w-3 h-3" />
                  2023 Parsial (67 Hari)
                </span>
              </div>
              <h1 className="text-xl lg:text-2xl font-bold tracking-tight text-white">
                Mall Revenue &amp; Customer Behavior Analysis
              </h1>
              <p className="text-xs lg:text-sm text-slate-400 max-w-4xl">
                Evaluasi komprehensif kinerja penjualan ritel, konsentrasi
                pendapatan kategori, peringkat 10 pusat perbelanjaan, profil
                demografis pelanggan, dan preferensi pembayaran.
              </p>
            </div>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={resetFilters}
                className="self-start inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filter
              </button>
            )}
          </div>

          {/* Filter Controls */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 pt-2 border-t border-slate-800/80">
            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-slate-400">
                Tahun Transaksi
              </span>
              <select
                value={filters.year}
                onChange={(e) => updateFilter("year", e.target.value)}
                className="w-full rounded-lg bg-[#0b1221] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
              >
                <option value="all">Semua Tahun (2021–2023)</option>
                {data.filterOptions.years.map((y) => (
                  <option key={y} value={y}>
                    {y === "2023" ? "2023 (Parsial s.d. 8 Mar)" : y}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-slate-400">
                Pusat Perbelanjaan
              </span>
              <select
                value={filters.mall}
                onChange={(e) => updateFilter("mall", e.target.value)}
                className="w-full rounded-lg bg-[#0b1221] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
              >
                <option value="all">Semua Mal (10 Lokasi)</option>
                {data.filterOptions.malls.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-slate-400">
                Kategori Produk
              </span>
              <select
                value={filters.category}
                onChange={(e) => updateFilter("category", e.target.value)}
                className="w-full rounded-lg bg-[#0b1221] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
              >
                <option value="all">Semua Kategori (8)</option>
                {data.filterOptions.categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-slate-400">
                Gender Pelanggan
              </span>
              <select
                value={filters.gender}
                onChange={(e) => updateFilter("gender", e.target.value)}
                className="w-full rounded-lg bg-[#0b1221] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
              >
                <option value="all">Semua Gender</option>
                {data.filterOptions.genders.map((g) => (
                  <option key={g} value={g}>
                    {g === "Female" ? "Female (Perempuan)" : "Male (Laki-laki)"}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="block text-[11px] font-medium text-slate-400">
                Metode Pembayaran
              </span>
              <select
                value={filters.payment}
                onChange={(e) => updateFilter("payment", e.target.value)}
                className="w-full rounded-lg bg-[#0b1221] border border-slate-700/80 px-2.5 py-1.5 text-xs text-slate-100 focus:outline-none focus:border-indigo-400"
              >
                <option value="all">Semua Metode</option>
                {data.filterOptions.payments.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </header>

        {/* KPI Cards Row */}
        <section
          className={`grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-3.5 transition-opacity ${
            loading ? "opacity-60" : "opacity-100"
          }`}
        >
          <div className="rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Revenue</span>
              <Coins className="w-4 h-4 text-indigo-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {fmtCompact(data.kpis.totalRevenue)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Tepat: {fmtDec(data.kpis.totalRevenue, 2)}
            </div>
            <div className="pt-1 text-[11px] text-emerald-300">
              {data.kpis.ytd2223Pct !== null
                ? `YTD 2023 (1 Jan–8 Mar): ${data.kpis.ytd2223Pct >= 0 ? "+" : ""}${fmtDec(data.kpis.ytd2223Pct, 2)}% YoY`
                : `YoY 21–22: ${data.kpis.yoy2122Pct !== null ? `${fmtDec(data.kpis.yoy2122Pct, 2)}%` : "-"}`}
            </div>
          </div>

          <div className="rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Transaksi</span>
              <Receipt className="w-4 h-4 text-sky-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {fmtInt(data.kpis.totalTransactions)}
            </div>
            <div className="text-[11px] text-slate-400">
              Struk unik (1:1 per pelanggan)
            </div>
            <div className="pt-1 text-[11px] text-sky-300">
              Rata-rata usia: {fmtDec(data.kpis.avgAge, 1)} tahun
            </div>
          </div>

          <div className="rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Total Unit Terjual</span>
              <Package className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {fmtInt(data.kpis.totalUnits)}
            </div>
            <div className="text-[11px] text-slate-400">
              Rentang kuantitas 1–5 unit/struk
            </div>
            <div className="pt-1 text-[11px] text-emerald-300">
              Avg Basket Size: {fmtDec(data.kpis.avgBasketSize, 2)} unit
            </div>
          </div>

          <div className="rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Average Order Value (AOV)</span>
              <TrendingUp className="w-4 h-4 text-amber-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {fmtDec(data.kpis.aov, 2)}
            </div>
            <div className="text-[11px] text-slate-400">
              Median nilai struk:{" "}
              <span className="font-mono text-slate-200">
                {fmtDec(data.kpis.medianOrderValue, 2)}
              </span>
            </div>
            <div className="pt-1 text-[11px] text-amber-300">
              Distribusi condong kanan (skewed)
            </div>
          </div>

          <div className="rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>Dominasi Top 3 Kategori</span>
              <Layers className="w-4 h-4 text-rose-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              {fmtDec(data.kpis.top3RevSharePct, 2)}%
            </div>
            <div className="text-[11px] text-slate-400">
              Clothing, Shoes, Technology
            </div>
            <div className="pt-1 text-[11px] text-rose-300">
              Hanya {fmtDec(data.kpis.top3TxSharePct, 2)}% dari total transaksi
            </div>
          </div>
        </section>

        {/* Row 1 Charts: Monthly Trend + Category Revenue vs Volume */}
        <section
          id="tren"
          className="grid grid-cols-1 xl:grid-cols-12 gap-4"
        >
          <div className="xl:col-span-7 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Tren Revenue Bulanan (Jan 2021 – Mar 2023)
                </h2>
                <p className="text-xs text-slate-400">
                  Pendapatan bulanan stabil di kisaran 2,32–2,80 Jt; penurunan
                  Mar 2023 disebabkan cakupan parsial 8 hari pertama.
                </p>
              </div>
              {data.kpis.yoy2122Pct !== null && (
                <span className="self-start px-2.5 py-1 rounded-md text-[11px] font-mono bg-slate-800/90 text-slate-200 border border-slate-700/80">
                  2021→2022: {data.kpis.yoy2122Pct >= 0 ? "+" : ""}
                  {fmtDec(data.kpis.yoy2122Pct, 2)}%
                </span>
              )}
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={data.monthlyTrends}
                  margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="yearMonth"
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    tickLine={false}
                    axisLine={{ stroke: "#334155" }}
                    interval={2}
                  />
                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `${fmtDec(v / 1_000_000, 1)}Jt`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0b1221",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#f1f5f9",
                    }}
                    formatter={(value: unknown, name: unknown) => {
                      const num = Number(value ?? 0);
                      if (name === "revenue")
                        return [fmtDec(num, 2), "Revenue"];
                      return [fmtInt(num), String(name)];
                    }}
                    labelFormatter={(label) =>
                      label === "2023-03"
                        ? "2023-03 (Parsial: 1–8 Mar)"
                        : `Bulan: ${label}`
                    }
                  />
                  <ReferenceLine
                    x="2023-03"
                    stroke="#f59e0b"
                    strokeDasharray="4 4"
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#818cf8"
                    strokeWidth={2.2}
                    fill="url(#revGrad)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Porsi Revenue vs Volume Transaksi per Kategori
              </h2>
              <p className="text-xs text-slate-400">
                Ketimpangan nilai kategori: Technology hanya 5,02% transaksi
                namun menyumbang 23,01% total revenue.
              </p>
            </div>
            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.categoryPerformance}
                  layout="vertical"
                  margin={{ top: 4, right: 16, left: 10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                    horizontal={false}
                  />
                  <XAxis
                    type="number"
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    tickFormatter={(v) => `${v}%`}
                    domain={[0, 50]}
                  />
                  <YAxis
                    type="category"
                    dataKey="category"
                    width={102}
                    tick={{ fill: "#cbd5e1", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0b1221",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      `${fmtDec(Number(value ?? 0), 2)}%`,
                      name === "revSharePct"
                        ? "Porsi Revenue"
                        : "Porsi Transaksi",
                    ]}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px" }}
                    formatter={(value) =>
                      value === "revSharePct"
                        ? "Porsi Revenue (%)"
                        : "Porsi Transaksi (%)"
                    }
                  />
                  <Bar
                    dataKey="revSharePct"
                    fill="#6366f1"
                    radius={[0, 3, 3, 0]}
                    barSize={9}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="txSharePct"
                    fill="#38bdf8"
                    radius={[0, 3, 3, 0]}
                    barSize={9}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* Row 2 Charts: Mall Pareto + YTD Apples-to-Apples & Weekday/Weekend */}
        <section
          id="mal-kategori"
          className="grid grid-cols-1 xl:grid-cols-12 gap-4"
        >
          <div className="xl:col-span-7 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
              <div>
                <h2 className="text-sm font-semibold text-white">
                  Peringkat &amp; Kurva Pareto 10 Pusat Perbelanjaan
                </h2>
                <p className="text-xs text-slate-400">
                  Lima mal teratas menghasilkan 75,08% revenue; Mall of Istanbul
                  &amp; Kanyon memimpin dengan selisih tipis (~20% masing-masing).
                </p>
              </div>
              <span className="self-start px-2.5 py-1 rounded-md text-[11px] font-mono bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
                Top 5 = 75,08% Revenue
              </span>
            </div>
            <div className="h-[270px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={data.mallPerformance}
                  margin={{ top: 10, right: 12, left: 4, bottom: 28 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="mall"
                    tick={{ fill: "#cbd5e1", fontSize: 10 }}
                    angle={-22}
                    textAnchor="end"
                    interval={0}
                    height={55}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="left"
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    tickFormatter={(v) => `${fmtDec(v / 1_000_000, 1)}Jt`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    domain={[0, 100]}
                    tick={{ fill: "#fbbf24", fontSize: 10 }}
                    tickFormatter={(v) => `${v}%`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0b1221",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: unknown, name: unknown) => {
                      const num = Number(value ?? 0);
                      if (name === "revenue")
                        return [fmtDec(num, 2), "Revenue"];
                      if (name === "cumRevPct")
                        return [`${fmtDec(num, 2)}%`, "Kumulatif Pareto"];
                      return [String(value), String(name)];
                    }}
                  />
                  <Legend
                    wrapperStyle={{ fontSize: "11px" }}
                    formatter={(value) =>
                      value === "revenue"
                        ? "Total Revenue"
                        : "Kumulatif Pareto (%)"
                    }
                  />
                  <Bar
                    yAxisId="left"
                    dataKey="revenue"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    barSize={26}
                    isAnimationActive={false}
                  >
                    {data.mallPerformance.map((entry, idx) => (
                      <Cell
                        key={entry.mall}
                        fill={idx < 5 ? "#6366f1" : "#334155"}
                      />
                    ))}
                  </Bar>
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="cumRevPct"
                    stroke="#f59e0b"
                    strokeWidth={2.2}
                    dot={{ r: 3, fill: "#f59e0b" }}
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-5 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Perbandingan YTD Sebanding (1 Jan – 8 Mar)
              </h2>
              <p className="text-xs text-slate-400">
                Jendela 67 hari yang setara menunjukkan akselerasi +4,33% pada
                awal 2023 dibandingkan periode yang sama tahun 2022.
              </p>
            </div>
            <div className="h-[155px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={data.ytdComparison}
                  margin={{ top: 8, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="year"
                    tick={{ fill: "#cbd5e1", fontSize: 11 }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    tickFormatter={(v) => `${fmtDec(v / 1_000_000, 1)}Jt`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0b1221",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      name === "revenue"
                        ? fmtDec(Number(value ?? 0), 2)
                        : fmtInt(Number(value ?? 0)),
                      name === "revenue" ? "Revenue YTD" : "Transaksi YTD",
                    ]}
                  />
                  <Bar
                    dataKey="revenue"
                    radius={[4, 4, 0, 0]}
                    barSize={42}
                    isAnimationActive={false}
                  >
                    {data.ytdComparison.map((item) => (
                      <Cell
                        key={item.year}
                        fill={item.year === "2023" ? "#10b981" : "#475569"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Ringkasan Pola Hari dalam Seminggu */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">
                  Distribusi Transaksi per Hari (Senin–Minggu)
                </span>
                <span className="text-[11px] text-slate-400">
                  Relatif merata (~14,1–14,4 Rb/hari)
                </span>
              </div>
              <div className="grid grid-cols-7 gap-1.5">
                {data.dayOfWeek.map((d) => (
                  <div
                    key={d.dayNum}
                    className={`rounded-lg p-2 text-center border ${
                      d.isWeekend
                        ? "bg-indigo-500/10 border-indigo-500/30"
                        : "bg-[#0b1221] border-slate-800"
                    }`}
                  >
                    <div className="text-[10px] font-medium text-slate-400">
                      {d.dayName}
                    </div>
                    <div className="text-xs font-mono font-semibold text-white mt-0.5">
                      {fmtDec(d.revenue / 1_000_000, 2)}Jt
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {fmtInt(d.transactions)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Row 3 Charts: Demographic Segmentation + Payment & Basket Size */}
        <section
          id="demografi"
          className="grid grid-cols-1 xl:grid-cols-12 gap-4"
        >
          <div className="xl:col-span-6 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Segmentasi Demografis Pelanggan (Kelompok Usia &times; Gender)
              </h2>
              <p className="text-xs text-slate-400">
                Pelanggan perempuan (59,71% revenue) dan usia 56–69 tahun
                (26,61%) unggul karena volume kunjungan, sedangkan AOV antar
                segmen seragam (~660–710).
              </p>
            </div>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={demoChartData}
                  margin={{ top: 10, right: 16, left: 4, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#1e293b"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="ageGroup"
                    tick={{ fill: "#cbd5e1", fontSize: 11 }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#94a3b8", fontSize: 10 }}
                    tickFormatter={(v) => `${fmtDec(v / 1_000_000, 1)}Jt`}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#0b1221",
                      borderColor: "#334155",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                    formatter={(value: unknown, name: unknown) => [
                      fmtDec(Number(value ?? 0), 2),
                      name === "Female"
                        ? "Revenue Female"
                        : "Revenue Male",
                    ]}
                  />
                  <Legend wrapperStyle={{ fontSize: "11px" }} />
                  <Bar
                    dataKey="Female"
                    fill="#ec4899"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                    isAnimationActive={false}
                  />
                  <Bar
                    dataKey="Male"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                    barSize={22}
                    isAnimationActive={false}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="xl:col-span-6 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-4">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Metode Pembayaran &amp; Kontribusi Basket Size (Kuantitas 1–5)
              </h2>
              <p className="text-xs text-slate-400">
                Cash mendominasi di seluruh segmen (~44,79%), sedangkan
                pembelian Bulk (4–5 unit) menyumbang 59,99% total revenue.
              </p>
            </div>

            {/* Payment bars */}
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-slate-300">
                Porsi Metode Pembayaran
              </div>
              {data.paymentAnalysis.map((pm) => (
                <div key={pm.paymentMethod} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-200 font-medium">
                      {pm.paymentMethod}
                    </span>
                    <span className="font-mono text-slate-300">
                      {fmtDec(pm.revSharePct, 2)}% ({fmtInt(pm.transactions)}{" "}
                      tx &bull; AOV {fmtDec(pm.aov, 1)})
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pm.revSharePct}%`,
                        backgroundColor:
                          PAYMENT_COLORS[pm.paymentMethod] || "#6366f1",
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Basket size bars */}
            <div className="pt-2 border-t border-slate-800/80 space-y-2">
              <div className="flex justify-between text-xs">
                <span className="font-medium text-slate-300">
                  Kontribusi Revenue berdasarkan Kuantitas per Struk
                </span>
                <span className="text-[11px] text-emerald-300 font-mono">
                  Bulk (4–5): 59,99% Rev
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {data.basketTiers.map((b) => (
                  <div
                    key={b.quantity}
                    className="rounded-lg bg-[#0b1221] border border-slate-800 p-2.5 text-center space-y-1"
                  >
                    <div className="text-[11px] text-slate-400">
                      Qty {b.quantity}
                    </div>
                    <div className="text-xs font-bold font-mono text-indigo-300">
                      {fmtDec(b.revSharePct, 1)}%
                    </div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {fmtDec(b.revenue / 1_000_000, 2)}Jt
                    </div>
                    <div className="text-[10px] text-slate-500">
                      {fmtDec(b.txSharePct, 1)}% tx
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Detailed Mall Matrix Table */}
        <section className="rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Tabel Matriks Kinerja 10 Pusat Perbelanjaan
              </h2>
              <p className="text-xs text-slate-400">
                Klik judul kolom angka untuk mengurutkan peringkat kinerja mal.
              </p>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="py-2.5 px-3 font-medium">#</th>
                  <th className="py-2.5 px-3 font-medium">Pusat Perbelanjaan</th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("transactions")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      Transaksi <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    Unit Terjual
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("revenue")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      Total Revenue <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    Porsi (%)
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    Kumulatif (%)
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("aov")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      AOV <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium text-right">
                    <button
                      type="button"
                      onClick={() => handleSort("yoy2122Pct")}
                      className="inline-flex items-center gap-1 hover:text-white"
                    >
                      YoY 21→22 <ArrowUpDown className="w-3 h-3" />
                    </button>
                  </th>
                  <th className="py-2.5 px-3 font-medium">Kategori Teratas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedMalls.map((row, idx) => (
                  <tr
                    key={row.mall}
                    className="hover:bg-slate-800/35 transition-colors"
                  >
                    <td className="py-2 px-3 font-mono text-slate-400">
                      {idx + 1}
                    </td>
                    <td className="py-2 px-3 font-medium text-white">
                      {row.mall}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-200">
                      {fmtInt(row.transactions)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-300">
                      {fmtInt(row.totalUnits)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono font-semibold text-indigo-300">
                      {fmtDec(row.revenue, 2)}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-300">
                      {fmtDec(row.revSharePct, 2)}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-amber-300">
                      {fmtDec(row.cumRevPct, 2)}%
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-slate-200">
                      {fmtDec(row.aov, 2)}
                    </td>
                    <td
                      className={`py-2 px-3 text-right font-mono ${
                        row.yoy2122Pct === null
                          ? "text-slate-500"
                          : row.yoy2122Pct >= 0
                          ? "text-emerald-400"
                          : "text-rose-400"
                      }`}
                    >
                      {row.yoy2122Pct === null
                        ? "-"
                        : `${row.yoy2122Pct >= 0 ? "+" : ""}${fmtDec(
                            row.yoy2122Pct,
                            2
                          )}%`}
                    </td>
                    <td className="py-2 px-3 text-slate-300">
                      {row.topCategory}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Insights, Recommendations & Methodology/Limitations */}
        <section
          id="wawasan"
          className="grid grid-cols-1 xl:grid-cols-12 gap-4"
        >
          <div className="xl:col-span-4 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              Temuan Utama (Evidence-Backed)
            </h2>
            <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="font-semibold text-indigo-300">
                  1. Konsentrasi Kategori Ekstrem:
                </span>{" "}
                Clothing (45,33%), Shoes (26,46%), dan Technology (23,01%)
                menghasilkan <strong>94,80%</strong> total revenue meski hanya
                49,79% dari jumlah struk.
              </li>
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="font-semibold text-sky-300">
                  2. Pareto 5 Mal Teratas:
                </span>{" "}
                Mall of Istanbul, Kanyon, Metrocity, Metropol AVM, dan Istinye
                Park menyumbang <strong>75,08%</strong> revenue, didorong oleh
                volume trafik dan bukan perbedaan AOV (uji Kruskal-Wallis{" "}
                <em>p</em> = 0,90).
              </li>
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="font-semibold text-emerald-300">
                  3. Efek Ukuran Keranjang &amp; Momentum YTD:
                </span>{" "}
                Pembelian 4–5 unit menghasilkan <strong>59,99%</strong>{" "}
                revenue. Secara YTD (1 Jan–8 Mar), penjualan 2023 tumbuh{" "}
                <strong>+4,33% YoY</strong> dibanding 2022.
              </li>
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="font-semibold text-amber-300">
                  4. Dominasi Tunai pada Tiket Besar:
                </span>{" "}
                Pembayaran Cash tetap 44,91% bahkan pada transaksi Premium
                (&ge;1.500), seragam lintas seluruh kelompok usia (Chi-square{" "}
                <em>p</em> = 0,98).
              </li>
            </ul>
          </div>

          <div className="xl:col-span-4 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              Rekomendasi Strategis
            </h2>
            <ul className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="inline-block px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold text-[10px] mr-1.5">
                  P1
                </span>
                <span className="font-semibold text-white">
                  Bundling Cross-Sell Kategori Trafik Tinggi:
                </span>{" "}
                Pasangkan <em>Food &amp; Beverage</em> dan <em>Cosmetics</em>{" "}
                (30,04% trafik) dengan voucher diskon kategori{" "}
                <em>Clothing</em> dan <em>Shoes</em> untuk mengonversi lalu
                lintas tinggi menjadi nilai struk besar.
              </li>
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="inline-block px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 font-semibold text-[10px] mr-1.5">
                  P1
                </span>
                <span className="font-semibold text-white">
                  Insentif Tier Kuantitas (3→4+ Unit):
                </span>{" "}
                Dorong promosi <em>multi-buy</em> pada kategori menengah-tinggi
                untuk mengangkat segmen kuantitas 2–3 menuju <em>Bulk</em>{" "}
                (4–5 unit).
              </li>
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="inline-block px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold text-[10px] mr-1.5">
                  P2
                </span>
                <span className="font-semibold text-white">
                  Program Cicilan &amp; Cashback Kartu untuk Tiket Premium:
                </span>{" "}
                Alihkan porsi Cash 44,91% pada transaksi &ge;1.500 (khususnya
                Technology &amp; Shoes) ke Credit/Debit Card bersama mitra
                perbankan.
              </li>
              <li className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800">
                <span className="inline-block px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 font-semibold text-[10px] mr-1.5">
                  P2
                </span>
                <span className="font-semibold text-white">
                  Audit Penurunan Trafik Emaar Square &amp; Metropol AVM:
                </span>{" "}
                Fokuskan investigasi operasional pada Emaar Square Mall (-8,68%
                YoY 21→22) meski AOV-nya tertinggi (704,72).
              </li>
            </ul>
          </div>

          <div className="xl:col-span-4 rounded-xl bg-[#10192b] border border-slate-800/90 p-4 space-y-3">
            <h2 className="text-sm font-semibold text-white">
              Definisi, Asumsi &amp; Keterbatasan Data
            </h2>
            <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <div className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800 space-y-1">
                <div className="font-semibold text-slate-200">
                  Definisi Metrik &amp; Harga
                </div>
                <p>
                  Kolom sumber <code>price</code> terbukti secara empiris
                  merupakan nilai total baris transaksi (
                  <code>unit_price &times; quantity</code>) dengan harga satuan
                  tetap per kategori (5,23 hingga 1.050,00).
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800 space-y-1">
                <div className="font-semibold text-slate-200">
                  Keterbatasan Identitas &amp; Profitabilitas
                </div>
                <p>
                  Setiap <code>customer_id</code> muncul tepat satu kali (99.457
                  unik), sehingga retensi atau <em>repeat purchase</em> tidak
                  dapat diukur. Data HPP, margin, diskon, dan target anggaran
                  juga tidak tersedia.
                </p>
              </div>
              <div className="p-2.5 rounded-lg bg-[#0b1221] border border-slate-800 space-y-1">
                <div className="font-semibold text-slate-200">
                  Interpretasi Asosiatif (Non-Kausal)
                </div>
                <p>
                  Uji statistik menunjukkan keseragaman bauran kategori dan AOV
                  antar-mal maupun demografi (<em>p</em> &gt; 0,25), yang
                  mengindikasikan pola sampel terstandarisasi dan menuntut kehati-hatian terhadap klaim kausalitas.
                </p>
              </div>
            </div>
          </div>
        </section>

        <footer className="pt-1 pb-2 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[11px] text-slate-500 border-t border-slate-800/70">
          <span>
            Mall Revenue &amp; Customer Behavior Analysis &bull; Laporan Analitik
            Eksekutif (2021–2023)
          </span>
          <span>
            Disusun oleh Yohanes Dimas Pratama &bull; Data Analyst
          </span>
        </footer>
      </main>
    </div>
  );
}
