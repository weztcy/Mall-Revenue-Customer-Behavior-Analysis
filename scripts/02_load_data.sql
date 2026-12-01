-- 02_load_data.sql
-- Project: Mall Revenue & Customer Behavior Analysis
-- Purpose: Ingest raw source CSV into raw_transactions without altering source values.

INSERT INTO raw_transactions
SELECT
    invoice_no,
    customer_id,
    gender,
    CAST(age AS INTEGER) AS age,
    category,
    CAST(quantity AS INTEGER) AS quantity,
    CAST(price AS DECIMAL(12, 2)) AS price,
    payment_method,
    invoice_date,
    shopping_mall
FROM read_csv(
    'dataset/customer_shopping_data.csv',
    header = true,
    delim = ',',
    quote = '"',
    all_varchar = true
);

-- Load verification
SELECT
    COUNT(*) AS raw_row_count,
    COUNT(DISTINCT invoice_no) AS distinct_invoices,
    COUNT(DISTINCT customer_id) AS distinct_customers
FROM raw_transactions;
