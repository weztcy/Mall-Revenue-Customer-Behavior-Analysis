-- 03_data_quality.sql
-- Project: Mall Revenue & Customer Behavior Analysis
-- Purpose: Comprehensive data profiling, completeness, uniqueness, validity, consistency, and outlier checks.

-- 1. Completeness (NULL & blank checks)
SELECT
    COUNT(*) AS total_rows,
    SUM(CASE WHEN invoice_no IS NULL OR TRIM(invoice_no) = '' THEN 1 ELSE 0 END) AS null_invoice_no,
    SUM(CASE WHEN customer_id IS NULL OR TRIM(customer_id) = '' THEN 1 ELSE 0 END) AS null_customer_id,
    SUM(CASE WHEN gender IS NULL OR TRIM(gender) = '' THEN 1 ELSE 0 END) AS null_gender,
    SUM(CASE WHEN age IS NULL THEN 1 ELSE 0 END) AS null_age,
    SUM(CASE WHEN category IS NULL OR TRIM(category) = '' THEN 1 ELSE 0 END) AS null_category,
    SUM(CASE WHEN quantity IS NULL THEN 1 ELSE 0 END) AS null_quantity,
    SUM(CASE WHEN price IS NULL THEN 1 ELSE 0 END) AS null_price,
    SUM(CASE WHEN payment_method IS NULL OR TRIM(payment_method) = '' THEN 1 ELSE 0 END) AS null_payment_method,
    SUM(CASE WHEN invoice_date IS NULL OR TRIM(invoice_date) = '' THEN 1 ELSE 0 END) AS null_invoice_date,
    SUM(CASE WHEN shopping_mall IS NULL OR TRIM(shopping_mall) = '' THEN 1 ELSE 0 END) AS null_shopping_mall
FROM raw_transactions;

-- 2. Uniqueness & exact duplicate checks
SELECT
    COUNT(*) AS total_rows,
    COUNT(DISTINCT invoice_no) AS unique_invoice_no,
    COUNT(*) - COUNT(DISTINCT invoice_no) AS duplicate_invoice_no,
    COUNT(DISTINCT customer_id) AS unique_customer_id,
    COUNT(*) - COUNT(DISTINCT customer_id) AS duplicate_customer_id
FROM raw_transactions;

SELECT COUNT(*) AS exact_full_row_duplicates
FROM (
    SELECT *, COUNT(*) AS cnt
    FROM raw_transactions
    GROUP BY ALL
    HAVING COUNT(*) > 1
);

-- 3. Whitespace & format consistency checks
SELECT
    SUM(CASE WHEN invoice_no <> TRIM(invoice_no) THEN 1 ELSE 0 END) AS ws_invoice_no,
    SUM(CASE WHEN customer_id <> TRIM(customer_id) THEN 1 ELSE 0 END) AS ws_customer_id,
    SUM(CASE WHEN gender <> TRIM(gender) THEN 1 ELSE 0 END) AS ws_gender,
    SUM(CASE WHEN category <> TRIM(category) THEN 1 ELSE 0 END) AS ws_category,
    SUM(CASE WHEN payment_method <> TRIM(payment_method) THEN 1 ELSE 0 END) AS ws_payment_method,
    SUM(CASE WHEN shopping_mall <> TRIM(shopping_mall) THEN 1 ELSE 0 END) AS ws_shopping_mall,
    SUM(CASE WHEN TRY_STRPTIME(TRIM(invoice_date), '%d/%m/%Y') IS NULL THEN 1 ELSE 0 END) AS invalid_date_format
FROM raw_transactions;

-- 4. Numeric summary & domain validity
SELECT
    MIN(age) AS min_age,
    MAX(age) AS max_age,
    ROUND(AVG(age), 2) AS avg_age,
    PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY age) AS median_age,
    MIN(quantity) AS min_qty,
    MAX(quantity) AS max_qty,
    ROUND(AVG(quantity), 4) AS avg_qty,
    MIN(price) AS min_price,
    MAX(price) AS max_price,
    ROUND(AVG(price), 2) AS avg_price,
    PERCENTILE_CONT(0.50) WITHIN GROUP (ORDER BY price) AS median_price,
    ROUND(STDDEV_SAMP(price), 2) AS stddev_price
FROM raw_transactions;

-- 5. Unit price consistency check per category (verifies whether price = unit_price * quantity)
SELECT
    category,
    COUNT(*) AS tx_count,
    COUNT(DISTINCT ROUND(price / quantity, 2)) AS distinct_unit_prices,
    MIN(ROUND(price / quantity, 2)) AS min_unit_price,
    MAX(ROUND(price / quantity, 2)) AS max_unit_price
FROM raw_transactions
GROUP BY category
ORDER BY max_unit_price DESC;

-- 6. IQR outlier detection on transaction line_total (price) and age
WITH bounds AS (
    SELECT
        PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY price) AS q1_price,
        PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY price) AS q3_price,
        PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY age) AS q1_age,
        PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY age) AS q3_age
    FROM raw_transactions
),
thresholds AS (
    SELECT
        q1_price,
        q3_price,
        q3_price - q1_price AS iqr_price,
        q1_price - 1.5 * (q3_price - q1_price) AS lower_price,
        q3_price + 1.5 * (q3_price - q1_price) AS upper_price,
        q1_age - 1.5 * (q3_age - q1_age) AS lower_age,
        q3_age + 1.5 * (q3_age - q1_age) AS upper_age
    FROM bounds
)
SELECT
    t.q1_price,
    t.q3_price,
    t.iqr_price,
    ROUND(t.upper_price, 2) AS upper_fence_price,
    SUM(CASE WHEN r.price > t.upper_price THEN 1 ELSE 0 END) AS price_high_outliers,
    ROUND(100.0 * SUM(CASE WHEN r.price > t.upper_price THEN 1 ELSE 0 END) / COUNT(*), 2) AS price_outlier_pct,
    SUM(CASE WHEN r.age < t.lower_age OR r.age > t.upper_age THEN 1 ELSE 0 END) AS age_outliers
FROM raw_transactions r
CROSS JOIN thresholds t
GROUP BY t.q1_price, t.q3_price, t.iqr_price, t.upper_price;

-- 7. Outlier composition by category (to confirm statistical extreme vs error)
WITH thresholds AS (
    SELECT
        PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY price)
        + 1.5 * (
            PERCENTILE_CONT(0.75) WITHIN GROUP (ORDER BY price)
            - PERCENTILE_CONT(0.25) WITHIN GROUP (ORDER BY price)
        ) AS upper_price
    FROM raw_transactions
)
SELECT
    r.category,
    r.quantity,
    COUNT(*) AS outlier_rows,
    MIN(r.price) AS min_outlier_price,
    MAX(r.price) AS max_outlier_price
FROM raw_transactions r
CROSS JOIN thresholds t
WHERE r.price > t.upper_price
GROUP BY r.category, r.quantity
ORDER BY r.category, r.quantity;
