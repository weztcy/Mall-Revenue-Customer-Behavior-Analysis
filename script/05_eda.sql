-- 05_eda.sql
-- Project: Mall Revenue & Customer Behavior Analysis
-- Purpose: Exploratory Data Analysis (univariate, bivariate, temporal, and distribution metrics).

-- 1. Yearly coverage & partial-year 2023 check
SELECT
    invoice_year,
    MIN(invoice_date) AS first_date,
    MAX(invoice_date) AS last_date,
    COUNT(DISTINCT invoice_date) AS active_days,
    COUNT(*) AS transactions,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(AVG(line_total), 2) AS avg_order_value
FROM mart_transactions
GROUP BY invoice_year
ORDER BY invoice_year;

-- 2. Univariate distributions: Category
SELECT
    category,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS rev_share_pct,
    ROUND(AVG(unit_price), 2) AS unit_price,
    ROUND(AVG(line_total), 2) AS avg_order_value,
    PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY line_total) AS median_order_value,
    ROUND(AVG(quantity), 2) AS avg_quantity
FROM mart_transactions
GROUP BY category
ORDER BY total_revenue DESC;

-- 3. Univariate distributions: Shopping Mall
SELECT
    shopping_mall,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS rev_share_pct,
    ROUND(AVG(line_total), 2) AS avg_order_value,
    ROUND(AVG(quantity), 2) AS avg_quantity
FROM mart_transactions
GROUP BY shopping_mall
ORDER BY total_revenue DESC;

-- 4. Univariate distributions: Gender, Age Group, Payment Method, Basket Tier
SELECT
    gender,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS rev_share_pct,
    ROUND(AVG(line_total), 2) AS avg_order_value,
    ROUND(AVG(age), 2) AS avg_age
FROM mart_transactions
GROUP BY gender
ORDER BY total_revenue DESC;

SELECT
    age_group,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS rev_share_pct,
    ROUND(AVG(line_total), 2) AS avg_order_value,
    ROUND(AVG(quantity), 2) AS avg_quantity
FROM mart_transactions
GROUP BY age_group
ORDER BY age_group;

SELECT
    payment_method,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS rev_share_pct,
    ROUND(AVG(line_total), 2) AS avg_order_value
FROM mart_transactions
GROUP BY payment_method
ORDER BY total_revenue DESC;

SELECT
    quantity,
    basket_tier,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS rev_share_pct
FROM mart_transactions
GROUP BY quantity, basket_tier
ORDER BY quantity;

-- 5. Day-of-week & weekend exploration
SELECT
    day_of_week_num,
    day_of_week_name,
    is_weekend,
    COUNT(*) AS transactions,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(AVG(line_total), 2) AS avg_order_value
FROM mart_transactions
GROUP BY day_of_week_num, day_of_week_name, is_weekend
ORDER BY day_of_week_num;

-- 6. Correlation exploration (numeric variables)
SELECT
    ROUND(CORR(age, line_total), 5) AS corr_age_line_total,
    ROUND(CORR(age, quantity), 5) AS corr_age_quantity,
    ROUND(CORR(age, unit_price), 5) AS corr_age_unit_price,
    ROUND(CORR(quantity, line_total), 5) AS corr_quantity_line_total
FROM mart_transactions;
