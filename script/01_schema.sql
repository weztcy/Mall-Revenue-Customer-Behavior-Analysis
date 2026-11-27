-- 01_schema.sql
-- Project: Mall Revenue & Customer Behavior Analysis
-- Purpose: Define raw staging, cleaned, and transformed analytical tables.

DROP VIEW IF EXISTS vw_mart_sales;
DROP VIEW IF EXISTS vw_kpi_summary;
DROP VIEW IF EXISTS vw_monthly_trends;
DROP VIEW IF EXISTS vw_mall_performance;
DROP VIEW IF EXISTS vw_category_performance;
DROP VIEW IF EXISTS vw_demographic_segments;
DROP VIEW IF EXISTS vw_payment_analysis;
DROP TABLE IF EXISTS mart_transactions;
DROP TABLE IF EXISTS clean_transactions;
DROP TABLE IF EXISTS raw_transactions;

-- Raw table preserving exact source CSV representation
CREATE TABLE raw_transactions (
    invoice_no     VARCHAR NOT NULL,
    customer_id    VARCHAR NOT NULL,
    gender         VARCHAR NOT NULL,
    age            INTEGER NOT NULL,
    category       VARCHAR NOT NULL,
    quantity       INTEGER NOT NULL,
    price          DECIMAL(12, 2) NOT NULL,
    payment_method VARCHAR NOT NULL,
    invoice_date   VARCHAR NOT NULL,
    shopping_mall  VARCHAR NOT NULL
);

-- Cleaned table with parsed DATE, standardized text, and integrity flags
CREATE TABLE clean_transactions (
    invoice_no          VARCHAR PRIMARY KEY,
    customer_id         VARCHAR UNIQUE NOT NULL,
    gender              VARCHAR NOT NULL CHECK (gender IN ('Female', 'Male')),
    age                 INTEGER NOT NULL CHECK (age BETWEEN 18 AND 100),
    category            VARCHAR NOT NULL,
    quantity            INTEGER NOT NULL CHECK (quantity > 0),
    line_total          DECIMAL(12, 2) NOT NULL CHECK (line_total > 0),
    unit_price          DECIMAL(12, 2) NOT NULL CHECK (unit_price > 0),
    payment_method      VARCHAR NOT NULL,
    invoice_date        DATE NOT NULL,
    shopping_mall       VARCHAR NOT NULL,
    is_price_outlier_iqr BOOLEAN NOT NULL
);

-- Transformed analytical mart with calendar dimensions and behavioral segments
CREATE TABLE mart_transactions (
    invoice_no           VARCHAR PRIMARY KEY,
    customer_id          VARCHAR UNIQUE NOT NULL,
    invoice_date         DATE NOT NULL,
    invoice_year         INTEGER NOT NULL,
    invoice_quarter      INTEGER NOT NULL,
    year_quarter         VARCHAR NOT NULL,
    invoice_month        INTEGER NOT NULL,
    year_month           VARCHAR NOT NULL,
    month_name           VARCHAR NOT NULL,
    day_of_week_num      INTEGER NOT NULL, -- 1=Mon .. 7=Sun (ISO)
    day_of_week_name     VARCHAR NOT NULL,
    is_weekend           BOOLEAN NOT NULL,
    is_partial_year_2023 BOOLEAN NOT NULL,
    shopping_mall        VARCHAR NOT NULL,
    category             VARCHAR NOT NULL,
    gender               VARCHAR NOT NULL,
    age                  INTEGER NOT NULL,
    age_group            VARCHAR NOT NULL,
    payment_method       VARCHAR NOT NULL,
    quantity             INTEGER NOT NULL,
    basket_tier          VARCHAR NOT NULL,
    unit_price           DECIMAL(12, 2) NOT NULL,
    line_total           DECIMAL(12, 2) NOT NULL,
    spend_tier           VARCHAR NOT NULL,
    is_price_outlier_iqr BOOLEAN NOT NULL
);
