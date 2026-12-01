-- 07_views.sql
-- Project: Mall Revenue & Customer Behavior Analysis
-- Purpose: Analytical views backing reporting and interactive dashboard queries.

CREATE OR REPLACE VIEW vw_mart_sales AS
SELECT * FROM mart_transactions;

CREATE OR REPLACE VIEW vw_kpi_summary AS
SELECT
    COUNT(*) AS total_transactions,
    COUNT(DISTINCT customer_id) AS unique_customers,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(AVG(line_total), 2) AS avg_order_value,
    ROUND(PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY line_total), 2) AS median_order_value,
    ROUND(AVG(quantity), 2) AS avg_basket_size,
    ROUND(AVG(age), 1) AS avg_customer_age,
    MIN(invoice_date) AS min_date,
    MAX(invoice_date) AS max_date
FROM mart_transactions;

CREATE OR REPLACE VIEW vw_monthly_trends AS
SELECT
    year_month,
    invoice_year,
    invoice_month,
    month_name,
    is_partial_year_2023,
    COUNT(*) AS transactions,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(AVG(line_total), 2) AS avg_order_value
FROM mart_transactions
GROUP BY year_month, invoice_year, invoice_month, month_name, is_partial_year_2023
ORDER BY year_month;

CREATE OR REPLACE VIEW vw_mall_performance AS
SELECT
    shopping_mall,
    COUNT(*) AS transactions,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(line_total), 2) AS avg_order_value,
    ROUND(AVG(quantity), 2) AS avg_basket_size
FROM mart_transactions
GROUP BY shopping_mall
ORDER BY total_revenue DESC;

CREATE OR REPLACE VIEW vw_category_performance AS
SELECT
    category,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(unit_price), 2) AS unit_price,
    ROUND(AVG(line_total), 2) AS avg_order_value,
    ROUND(AVG(quantity), 2) AS avg_basket_size
FROM mart_transactions
GROUP BY category
ORDER BY total_revenue DESC;

CREATE OR REPLACE VIEW vw_demographic_segments AS
SELECT
    gender,
    age_group,
    COUNT(*) AS transactions,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(AVG(line_total), 2) AS avg_order_value
FROM mart_transactions
GROUP BY gender, age_group
ORDER BY gender, age_group;

CREATE OR REPLACE VIEW vw_payment_analysis AS
SELECT
    payment_method,
    COUNT(*) AS transactions,
    ROUND(100.0 * COUNT(*) / SUM(COUNT(*)) OVER (), 2) AS tx_share_pct,
    SUM(quantity) AS total_units,
    ROUND(SUM(line_total), 2) AS total_revenue,
    ROUND(100.0 * SUM(line_total) / SUM(SUM(line_total)) OVER (), 2) AS revenue_share_pct,
    ROUND(AVG(line_total), 2) AS avg_order_value
FROM mart_transactions
GROUP BY payment_method
ORDER BY total_revenue DESC;
