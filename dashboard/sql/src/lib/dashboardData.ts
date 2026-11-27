import type { DuckDBValue } from "@duckdb/node-api";
import { queryRows } from "@/lib/db";

export interface DashboardFilters {
  year: string;
  mall: string;
  category: string;
  gender: string;
  payment: string;
}

function buildWhereClause(
  filters: DashboardFilters,
  options?: { excludeYear?: boolean }
): { clause: string; params: DuckDBValue[] } {
  const conditions: string[] = [];
  const params: DuckDBValue[] = [];

  if (!options?.excludeYear && filters.year !== "all") {
    const parsedYear = Number(filters.year);
    if (Number.isInteger(parsedYear) && [2021, 2022, 2023].includes(parsedYear)) {
      conditions.push("invoice_year = ?");
      params.push(parsedYear);
    }
  }
  if (filters.mall !== "all") {
    conditions.push("shopping_mall = ?");
    params.push(filters.mall);
  }
  if (filters.category !== "all") {
    conditions.push("category = ?");
    params.push(filters.category);
  }
  if (filters.gender !== "all") {
    conditions.push("gender = ?");
    params.push(filters.gender);
  }
  if (filters.payment !== "all") {
    conditions.push("payment_method = ?");
    params.push(filters.payment);
  }

  return {
    clause: conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "",
    params,
  };
}

export async function getDashboardData(filters: DashboardFilters) {
  const { clause, params } = buildWhereClause(filters);
  const { clause: noYearClause, params: noYearParams } = buildWhereClause(
    filters,
    { excludeYear: true }
  );

  const [
    filterOptionsRaw,
    kpiRaw,
    top3ShareRaw,
    yearlySummaryRaw,
    ytdRaw,
    monthlyRaw,
    mallRaw,
    categoryRaw,
    demographicRaw,
    paymentRaw,
    paymentSpendRaw,
    basketRaw,
    dayOfWeekRaw,
  ] = await Promise.all([
    queryRows<{
      malls: string[];
      categories: string[];
      payments: string[];
    }>(`
      SELECT
        LIST(DISTINCT shopping_mall ORDER BY shopping_mall) AS malls,
        LIST(DISTINCT category ORDER BY category) AS categories,
        LIST(DISTINCT payment_method ORDER BY payment_method) AS payments
      FROM mart_transactions
    `),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        COUNT(*) AS total_transactions,
        COALESCE(SUM(quantity), 0) AS total_units,
        ROUND(COALESCE(SUM(line_total), 0), 2) AS total_revenue,
        ROUND(COALESCE(AVG(line_total), 0), 2) AS avg_order_value,
        ROUND(COALESCE(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY line_total), 0), 2) AS median_order_value,
        ROUND(COALESCE(AVG(quantity), 0), 2) AS avg_basket_size,
        ROUND(COALESCE(AVG(age), 0), 1) AS avg_age,
        MIN(invoice_date)::VARCHAR AS min_date,
        MAX(invoice_date)::VARCHAR AS max_date
      FROM mart_transactions
      ${clause}
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        ROUND(
          100.0 * COALESCE(SUM(CASE WHEN category IN ('Clothing', 'Shoes', 'Technology') THEN line_total ELSE 0 END), 0)
          / NULLIF(SUM(line_total), 0),
          2
        ) AS top3_rev_share_pct,
        ROUND(
          100.0 * COUNT(CASE WHEN category IN ('Clothing', 'Shoes', 'Technology') THEN 1 END)
          / NULLIF(COUNT(*), 0),
          2
        ) AS top3_tx_share_pct
      FROM mart_transactions
      ${clause}
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        invoice_year,
        COUNT(*) AS transactions,
        SUM(quantity) AS total_units,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov
      FROM mart_transactions
      ${noYearClause}
      GROUP BY invoice_year
      ORDER BY invoice_year
    `,
      noYearParams
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        invoice_year,
        COUNT(*) AS ytd_transactions,
        SUM(quantity) AS ytd_units,
        ROUND(SUM(line_total), 2) AS ytd_revenue,
        ROUND(AVG(line_total), 2) AS ytd_aov
      FROM mart_transactions
      ${noYearClause ? `${noYearClause} AND` : "WHERE"}
        ((invoice_month < 3) OR (invoice_month = 3 AND EXTRACT(DAY FROM invoice_date) <= 8))
      GROUP BY invoice_year
      ORDER BY invoice_year
    `,
      noYearParams
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        year_month,
        invoice_year,
        invoice_month,
        is_partial_year_2023,
        COUNT(*) AS transactions,
        SUM(quantity) AS total_units,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov
      FROM mart_transactions
      ${clause}
      GROUP BY year_month, invoice_year, invoice_month, is_partial_year_2023
      ORDER BY year_month
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      WITH mall_agg AS (
        SELECT
          shopping_mall,
          COUNT(*) AS transactions,
          SUM(quantity) AS total_units,
          ROUND(SUM(line_total), 2) AS total_revenue,
          ROUND(AVG(line_total), 2) AS aov,
          ROUND(AVG(quantity), 2) AS avg_basket_size,
          ROUND(SUM(CASE WHEN invoice_year = 2021 THEN line_total ELSE 0 END), 2) AS rev_2021,
          ROUND(SUM(CASE WHEN invoice_year = 2022 THEN line_total ELSE 0 END), 2) AS rev_2022
        FROM mart_transactions
        ${clause}
        GROUP BY shopping_mall
      ),
      top_cat AS (
        SELECT
          shopping_mall,
          category AS top_category,
          ROW_NUMBER() OVER (PARTITION BY shopping_mall ORDER BY SUM(line_total) DESC) AS rn
        FROM mart_transactions
        ${clause}
        GROUP BY shopping_mall, category
      )
      SELECT
        m.shopping_mall,
        m.transactions,
        m.total_units,
        m.total_revenue,
        ROUND(100.0 * m.total_revenue / NULLIF(SUM(m.total_revenue) OVER (), 0), 2) AS rev_share_pct,
        ROUND(100.0 * SUM(m.total_revenue) OVER (ORDER BY m.total_revenue DESC ROWS UNBOUNDED PRECEDING)
          / NULLIF(SUM(m.total_revenue) OVER (), 0), 2) AS cumulative_rev_pct,
        m.aov,
        m.avg_basket_size,
        ROUND(100.0 * (m.rev_2022 - m.rev_2021) / NULLIF(m.rev_2021, 0), 2) AS yoy_21_22_pct,
        COALESCE(tc.top_category, '-') AS top_category
      FROM mall_agg m
      LEFT JOIN top_cat tc ON m.shopping_mall = tc.shopping_mall AND tc.rn = 1
      ORDER BY m.total_revenue DESC
    `,
      [...params, ...params]
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        category,
        COUNT(*) AS transactions,
        ROUND(100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS tx_share_pct,
        SUM(quantity) AS total_units,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(100.0 * SUM(line_total) / NULLIF(SUM(SUM(line_total)) OVER (), 0), 2) AS rev_share_pct,
        ROUND(AVG(unit_price), 2) AS unit_price,
        ROUND(AVG(line_total), 2) AS aov,
        ROUND(AVG(quantity), 2) AS avg_basket_size
      FROM mart_transactions
      ${clause}
      GROUP BY category
      ORDER BY total_revenue DESC
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        age_group,
        gender,
        COUNT(*) AS transactions,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov
      FROM mart_transactions
      ${clause}
      GROUP BY age_group, gender
      ORDER BY age_group, gender
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        payment_method,
        COUNT(*) AS transactions,
        ROUND(100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS tx_share_pct,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(100.0 * SUM(line_total) / NULLIF(SUM(SUM(line_total)) OVER (), 0), 2) AS rev_share_pct,
        ROUND(AVG(line_total), 2) AS aov
      FROM mart_transactions
      ${clause}
      GROUP BY payment_method
      ORDER BY total_revenue DESC
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        spend_tier,
        payment_method,
        COUNT(*) AS transactions,
        ROUND(100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (PARTITION BY spend_tier), 0), 2) AS tier_share_pct,
        ROUND(SUM(line_total), 2) AS total_revenue
      FROM mart_transactions
      ${clause}
      GROUP BY spend_tier, payment_method
      ORDER BY spend_tier, transactions DESC
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        quantity,
        basket_tier,
        COUNT(*) AS transactions,
        ROUND(100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (), 0), 2) AS tx_share_pct,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(100.0 * SUM(line_total) / NULLIF(SUM(SUM(line_total)) OVER (), 0), 2) AS rev_share_pct
      FROM mart_transactions
      ${clause}
      GROUP BY quantity, basket_tier
      ORDER BY quantity
    `,
      params
    ),
    queryRows<Record<string, unknown>>(
      `
      SELECT
        day_of_week_num,
        day_of_week_name,
        is_weekend,
        COUNT(*) AS transactions,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov
      FROM mart_transactions
      ${clause}
      GROUP BY day_of_week_num, day_of_week_name, is_weekend
      ORDER BY day_of_week_num
    `,
      params
    ),
  ]);

  const kpi = kpiRaw[0] ?? {};
  const top3 = top3ShareRaw[0] ?? {};
  const y21 = yearlySummaryRaw.find((r) => Number(r.invoice_year) === 2021);
  const y22 = yearlySummaryRaw.find((r) => Number(r.invoice_year) === 2022);
  const ytd22 = ytdRaw.find((r) => Number(r.invoice_year) === 2022);
  const ytd23 = ytdRaw.find((r) => Number(r.invoice_year) === 2023);

  return {
    filtersApplied: filters,
    filterOptions: {
      malls: filterOptionsRaw[0]?.malls ?? [],
      categories: filterOptionsRaw[0]?.categories ?? [],
      payments: filterOptionsRaw[0]?.payments ?? [],
      years: ["2021", "2022", "2023"],
      genders: ["Female", "Male"],
    },
    kpis: {
      totalTransactions: Number(kpi.total_transactions ?? 0),
      totalUnits: Number(kpi.total_units ?? 0),
      totalRevenue: Number(kpi.total_revenue ?? 0),
      aov: Number(kpi.avg_order_value ?? 0),
      medianOrderValue: Number(kpi.median_order_value ?? 0),
      avgBasketSize: Number(kpi.avg_basket_size ?? 0),
      avgAge: Number(kpi.avg_age ?? 0),
      minDate: String(kpi.min_date ?? ""),
      maxDate: String(kpi.max_date ?? ""),
      top3RevSharePct: Number(top3.top3_rev_share_pct ?? 0),
      top3TxSharePct: Number(top3.top3_tx_share_pct ?? 0),
      yoy2122Pct:
        y21 && y22 && Number(y21.total_revenue) > 0
          ? Number(
              (
                ((Number(y22.total_revenue) - Number(y21.total_revenue)) /
                  Number(y21.total_revenue)) *
                100
              ).toFixed(2)
            )
          : null,
      ytd2223Pct:
        ytd22 && ytd23 && Number(ytd22.ytd_revenue) > 0
          ? Number(
              (
                ((Number(ytd23.ytd_revenue) - Number(ytd22.ytd_revenue)) /
                  Number(ytd22.ytd_revenue)) *
                100
              ).toFixed(2)
            )
          : null,
    },
    ytdComparison: ytdRaw.map((r) => ({
      year: String(r.invoice_year),
      revenue: Number(r.ytd_revenue),
      transactions: Number(r.ytd_transactions),
      units: Number(r.ytd_units),
      aov: Number(r.ytd_aov),
    })),
    monthlyTrends: monthlyRaw.map((r) => ({
      yearMonth: String(r.year_month),
      year: Number(r.invoice_year),
      isPartial2023: Boolean(r.is_partial_year_2023),
      revenue: Number(r.total_revenue),
      transactions: Number(r.transactions),
      units: Number(r.total_units),
      aov: Number(r.aov),
    })),
    mallPerformance: mallRaw.map((r) => ({
      mall: String(r.shopping_mall),
      transactions: Number(r.transactions),
      totalUnits: Number(r.total_units),
      revenue: Number(r.total_revenue),
      revSharePct: Number(r.rev_share_pct),
      cumRevPct: Number(r.cumulative_rev_pct),
      aov: Number(r.aov),
      avgBasketSize: Number(r.avg_basket_size),
      yoy2122Pct: r.yoy_21_22_pct !== null ? Number(r.yoy_21_22_pct) : null,
      topCategory: String(r.top_category),
    })),
    categoryPerformance: categoryRaw.map((r) => ({
      category: String(r.category),
      transactions: Number(r.transactions),
      txSharePct: Number(r.tx_share_pct),
      totalUnits: Number(r.total_units),
      revenue: Number(r.total_revenue),
      revSharePct: Number(r.rev_share_pct),
      unitPrice: Number(r.unit_price),
      aov: Number(r.aov),
      avgBasketSize: Number(r.avg_basket_size),
    })),
    demographicSegments: demographicRaw.map((r) => ({
      ageGroup: String(r.age_group),
      gender: String(r.gender),
      transactions: Number(r.transactions),
      revenue: Number(r.total_revenue),
      aov: Number(r.aov),
    })),
    paymentAnalysis: paymentRaw.map((r) => ({
      paymentMethod: String(r.payment_method),
      transactions: Number(r.transactions),
      txSharePct: Number(r.tx_share_pct),
      revenue: Number(r.total_revenue),
      revSharePct: Number(r.rev_share_pct),
      aov: Number(r.aov),
    })),
    paymentBySpendTier: paymentSpendRaw.map((r) => ({
      spendTier: String(r.spend_tier),
      paymentMethod: String(r.payment_method),
      transactions: Number(r.transactions),
      tierSharePct: Number(r.tier_share_pct),
      revenue: Number(r.total_revenue),
    })),
    basketTiers: basketRaw.map((r) => ({
      quantity: Number(r.quantity),
      basketTier: String(r.basket_tier),
      transactions: Number(r.transactions),
      txSharePct: Number(r.tx_share_pct),
      revenue: Number(r.total_revenue),
      revSharePct: Number(r.rev_share_pct),
    })),
    dayOfWeek: dayOfWeekRaw.map((r) => ({
      dayNum: Number(r.day_of_week_num),
      dayName: String(r.day_of_week_name),
      isWeekend: Boolean(r.is_weekend),
      transactions: Number(r.transactions),
      revenue: Number(r.total_revenue),
      aov: Number(r.aov),
    })),
  };
}
