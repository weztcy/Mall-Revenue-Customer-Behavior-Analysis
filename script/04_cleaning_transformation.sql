-- 04_cleaning_transformation.sql
-- Project: Mall Revenue & Customer Behavior Analysis
-- Purpose: Populate clean_transactions and mart_transactions from raw_transactions, and export cleaned derivative CSV.

BEGIN TRANSACTION;

DELETE FROM mart_transactions;
DELETE FROM clean_transactions;

-- Step 1: Cleaning (date parsing, trimming, explicit unit_price, outlier flag retained without deletion)
WITH price_iqr AS (
    SELECT
        PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY price)
        + 1.5 * (
            PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY price)
            - PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY price)
        ) AS upper_fence
    FROM raw_transactions
)
INSERT INTO clean_transactions
SELECT
    TRIM(r.invoice_no) AS invoice_no,
    TRIM(r.customer_id) AS customer_id,
    TRIM(r.gender) AS gender,
    r.age,
    TRIM(r.category) AS category,
    r.quantity,
    r.price AS line_total,
    CAST(ROUND(r.price / r.quantity, 2) AS DECIMAL(12, 2)) AS unit_price,
    TRIM(r.payment_method) AS payment_method,
    CAST(STRPTIME(TRIM(r.invoice_date), '%d/%m/%Y') AS DATE) AS invoice_date,
    TRIM(r.shopping_mall) AS shopping_mall,
    (r.price > p.upper_fence) AS is_price_outlier_iqr
FROM raw_transactions r
CROSS JOIN price_iqr p
WHERE r.age BETWEEN 18 AND 100
  AND r.quantity > 0
  AND r.price > 0
  AND TRY_STRPTIME(TRIM(r.invoice_date), '%d/%m/%Y') IS NOT NULL;

-- Step 2: Transformation & Feature Engineering into analytical mart
INSERT INTO mart_transactions
SELECT
    c.invoice_no,
    c.customer_id,
    c.invoice_date,
    EXTRACT(YEAR FROM c.invoice_date)::INTEGER AS invoice_year,
    EXTRACT(QUARTER FROM c.invoice_date)::INTEGER AS invoice_quarter,
    STRFTIME(c.invoice_date, '%Y') || '-Q' || CAST(EXTRACT(QUARTER FROM c.invoice_date) AS VARCHAR) AS year_quarter,
    EXTRACT(MONTH FROM c.invoice_date)::INTEGER AS invoice_month,
    STRFTIME(c.invoice_date, '%Y-%m') AS year_month,
    STRFTIME(c.invoice_date, '%b') AS month_name,
    EXTRACT(ISODOW FROM c.invoice_date)::INTEGER AS day_of_week_num,
    STRFTIME(c.invoice_date, '%a') AS day_of_week_name,
    (EXTRACT(ISODOW FROM c.invoice_date) IN (6, 7)) AS is_weekend,
    (EXTRACT(YEAR FROM c.invoice_date) = 2023) AS is_partial_year_2023,
    c.shopping_mall,
    c.category,
    c.gender,
    c.age,
    CASE
        WHEN c.age BETWEEN 18 AND 25 THEN '18-25'
        WHEN c.age BETWEEN 26 AND 35 THEN '26-35'
        WHEN c.age BETWEEN 36 AND 45 THEN '36-45'
        WHEN c.age BETWEEN 46 AND 55 THEN '46-55'
        ELSE '56-69'
    END AS age_group,
    c.payment_method,
    c.quantity,
    CASE
        WHEN c.quantity = 1 THEN 'Single (1)'
        WHEN c.quantity BETWEEN 2 AND 3 THEN 'Medium (2-3)'
        ELSE 'Bulk (4-5)'
    END AS basket_tier,
    c.unit_price,
    c.line_total,
    CASE
        WHEN c.line_total < 100 THEN 'Low (<100)'
        WHEN c.line_total < 500 THEN 'Mid (100-499)'
        WHEN c.line_total < 1500 THEN 'High (500-1,499)'
        ELSE 'Premium (>=1,500)'
    END AS spend_tier,
    c.is_price_outlier_iqr
FROM clean_transactions c;

COMMIT;

-- Before/After reconciliation
SELECT
    (SELECT COUNT(*) FROM raw_transactions) AS raw_rows,
    (SELECT SUM(price) FROM raw_transactions) AS raw_total_revenue,
    (SELECT SUM(quantity) FROM raw_transactions) AS raw_total_units,
    (SELECT COUNT(*) FROM clean_transactions) AS clean_rows,
    (SELECT SUM(line_total) FROM clean_transactions) AS clean_total_revenue,
    (SELECT SUM(quantity) FROM clean_transactions) AS clean_total_units,
    (SELECT COUNT(*) FROM mart_transactions) AS mart_rows,
    (SELECT SUM(line_total) FROM mart_transactions) AS mart_total_revenue,
    (SELECT SUM(quantity) FROM mart_transactions) AS mart_total_units,
    (SELECT SUM(CASE WHEN ROUND(unit_price * quantity, 2) <> line_total THEN 1 ELSE 0 END) FROM clean_transactions) AS unit_price_mismatch_count;

-- Export cleaned & transformed analytical dataset separately in dataset/
COPY mart_transactions TO 'dataset/customer_shopping_cleaned.csv' (HEADER, DELIMITER ',');
