-- 06_analysis.sql
-- Project: Mall Revenue & Customer Behavior Analysis
-- Purpose: Deep analytical queries using CTEs and window functions for business questions & KPIs.

-- Q1: Apples-to-Apples YTD Comparison (Jan 1 - Mar 8 across 2021, 2022, 2023) + Full Year 2021 vs 2022
WITH full_years AS (
    SELECT
        invoice_year,
        COUNT(*) AS transactions,
        SUM(quantity) AS total_units,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov
    FROM mart_transactions
    WHERE invoice_year IN (2021, 2022)
    GROUP BY invoice_year
),
ytd_window AS (
    SELECT
        invoice_year,
        COUNT(*) AS ytd_transactions,
        SUM(quantity) AS ytd_units,
        ROUND(SUM(line_total), 2) AS ytd_revenue,
        ROUND(AVG(line_total), 2) AS ytd_aov
    FROM mart_transactions
    WHERE (invoice_month < 3) OR (invoice_month = 3 AND EXTRACT(DAY FROM invoice_date) <= 8)
    GROUP BY invoice_year
)
SELECT
    'Full Year' AS scope,
    invoice_year,
    transactions,
    total_units,
    total_revenue,
    aov,
    ROUND(100.0 * (total_revenue - LAG(total_revenue) OVER (ORDER BY invoice_year))
        / NULLIF(LAG(total_revenue) OVER (ORDER BY invoice_year), 0), 2) AS yoy_rev_growth_pct
FROM full_years
UNION ALL
SELECT
    'YTD (Jan 1 - Mar 8)' AS scope,
    invoice_year,
    ytd_transactions,
    ytd_units,
    ytd_revenue,
    ytd_aov,
    ROUND(100.0 * (ytd_revenue - LAG(ytd_revenue) OVER (ORDER BY invoice_year))
        / NULLIF(LAG(ytd_revenue) OVER (ORDER BY invoice_year), 0), 2) AS yoy_rev_growth_pct
FROM ytd_window
ORDER BY scope, invoice_year;

-- Q2: Monthly revenue trend with MoM growth and 3-month rolling average
WITH monthly AS (
    SELECT
        year_month,
        invoice_year,
        invoice_month,
        COUNT(*) AS transactions,
        SUM(quantity) AS total_units,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov
    FROM mart_transactions
    GROUP BY year_month, invoice_year, invoice_month
)
SELECT
    year_month,
    transactions,
    total_units,
    total_revenue,
    aov,
    ROUND(100.0 * (total_revenue - LAG(total_revenue) OVER (ORDER BY year_month))
        / NULLIF(LAG(total_revenue) OVER (ORDER BY year_month), 0), 2) AS mom_growth_pct,
    ROUND(AVG(total_revenue) OVER (ORDER BY year_month ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS rolling_3m_avg_rev
FROM monthly
ORDER BY year_month;

-- Q3: Mall performance, cumulative Pareto share, and 2021->2022 YoY growth
WITH mall_base AS (
    SELECT
        shopping_mall,
        COUNT(*) AS transactions,
        SUM(quantity) AS total_units,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov,
        ROUND(SUM(CASE WHEN invoice_year = 2021 THEN line_total ELSE 0 END), 2) AS rev_2021,
        ROUND(SUM(CASE WHEN invoice_year = 2022 THEN line_total ELSE 0 END), 2) AS rev_2022
    FROM mart_transactions
    GROUP BY shopping_mall
)
SELECT
    RANK() OVER (ORDER BY total_revenue DESC) AS rev_rank,
    shopping_mall,
    transactions,
    total_units,
    total_revenue,
    ROUND(100.0 * total_revenue / SUM(total_revenue) OVER (), 2) AS rev_share_pct,
    ROUND(100.0 * SUM(total_revenue) OVER (ORDER BY total_revenue DESC ROWS UNBOUNDED PRECEDING)
        / SUM(total_revenue) OVER (), 2) AS cumulative_rev_pct,
    aov,
    ROUND(100.0 * (rev_2022 - rev_2021) / NULLIF(rev_2021, 0), 2) AS yoy_21_22_pct
FROM mall_base
ORDER BY rev_rank;

-- Q4: Category mix within top vs mid/small malls (Revenue share % by Mall x Category)
WITH mall_cat AS (
    SELECT
        shopping_mall,
        category,
        COUNT(*) AS transactions,
        ROUND(SUM(line_total), 2) AS revenue
    FROM mart_transactions
    GROUP BY shopping_mall, category
)
SELECT
    shopping_mall,
    category,
    transactions,
    revenue,
    ROUND(100.0 * revenue / SUM(revenue) OVER (PARTITION BY shopping_mall), 2) AS mall_cat_rev_share_pct
FROM mall_cat
ORDER BY shopping_mall, revenue DESC;

-- Q5: Demographic (Gender x Age Group) segmentation & top category per segment
WITH demo AS (
    SELECT
        gender,
        age_group,
        COUNT(*) AS transactions,
        SUM(quantity) AS total_units,
        ROUND(SUM(line_total), 2) AS total_revenue,
        ROUND(AVG(line_total), 2) AS aov
    FROM mart_transactions
    GROUP BY gender, age_group
),
demo_cat AS (
    SELECT
        gender,
        age_group,
        category,
        ROUND(SUM(line_total), 2) AS cat_revenue,
        ROW_NUMBER() OVER (PARTITION BY gender, age_group ORDER BY SUM(line_total) DESC) AS rn
    FROM mart_transactions
    GROUP BY gender, age_group, category
)
SELECT
    d.gender,
    d.age_group,
    d.transactions,
    ROUND(100.0 * d.transactions / SUM(d.transactions) OVER (), 2) AS tx_share_pct,
    d.total_revenue,
    ROUND(100.0 * d.total_revenue / SUM(d.total_revenue) OVER (), 2) AS rev_share_pct,
    d.aov,
    dc.category AS top_revenue_category
FROM demo d
JOIN demo_cat dc ON d.gender = dc.gender AND d.age_group = dc.age_group AND dc.rn = 1
ORDER BY d.gender, d.age_group;

-- Q6: Payment method breakdown by spend tier and age group
SELECT
    spend_tier,
    payment_method,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY spend_tier), 2) AS tier_tx_share_pct,
    ROUND(SUM(line_total), 2) AS total_revenue
FROM mart_transactions
GROUP BY spend_tier, payment_method
ORDER BY spend_tier, transactions DESC;

SELECT
    age_group,
    payment_method,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (PARTITION BY age_group), 2) AS age_pm_share_pct
FROM mart_transactions
GROUP BY age_group, payment_method
ORDER BY age_group, transactions DESC;
