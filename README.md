# Mall Revenue & Customer Behavior Analysis

![Project Banner](screenshots/banner.webp)

![Project Type](https://img.shields.io/badge/Project_Type-Code--Based_Analytics-blue)
![Primary Language](https://img.shields.io/badge/Primary_Language-SQL-blue)
![Analytics Tools](https://img.shields.io/badge/Analytics_Tools-DuckDB_%7C_SciPy-orange)
![Data Processing](https://img.shields.io/badge/Data_Processing-SQL_%7C_DuckDB-informational)
![Visualization Tools](https://img.shields.io/badge/Visualization_Tools-Recharts_%7C_Canva-purple)
![Dashboard Platform](https://img.shields.io/badge/Dashboard_Platform-Next.js_Analytics_App-red)
![Dataset Format](https://img.shields.io/badge/Dataset_Format-CSV_%2F_DuckDB-green)
![Project Status](https://img.shields.io/badge/Project_Status-Completed-success)
![Project Year](https://img.shields.io/badge/Project_Year-2026-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

## Project Overview

Mall Revenue & Customer Behavior Analysis evaluates 99,457 point-of-sale retail invoices across 10 shopping malls in Istanbul from January 1, 2021, through March 8, 2023. Executed through a structured SQL pipeline in DuckDB paired with non-parametric statistical validation in Python and an interactive Next.js analytics dashboard, the project quantifies revenue concentration, category value asymmetry, apples-to-apples year-to-date (YTD) growth, demographic purchasing patterns, and payment channel preferences to support data-driven merchandising and mall portfolio decisions.

## Business Understanding

Retail portfolio managers operating multiple shopping malls require clear visibility into which locations, product categories, and basket sizes truly drive gross revenue versus transaction traffic. Because the dataset's 2023 records cover only 67 calendar days (ending March 8, 2023) and each `customer_id` maps 1:1 to a single invoice without repeat-purchase tracking, naive annual comparisons or uniform promotional spending across malls and categories would misallocate marketing budgets and inventory capacity.

- **Business Context:** Multi-mall retail portfolio spanning 10 Istanbul locations (`Mall of Istanbul`, `Kanyon`, `Metrocity`, `Metropol AVM`, `Istinye Park`, `Zorlu Center`, `Cevahir AVM`, `Viaport Outlet`, `Emaar Square Mall`, and `Forum Istanbul`) across 8 merchandise categories.
- **Problem Statement:** Without decomposing revenue into transaction volume, average order value (AOV), unit pricing, and comparable calendar windows, stakeholders risk treating high-traffic/low-ticket categories or lower-footfall/high-AOV malls improperly.
- **Project Objectives:** Measure comparable YTD and full-year revenue trajectories, quantify Pareto concentration across malls, expose volume-versus-value gaps across product categories, evaluate demographic and payment independence, and deliver prioritized commercial recommendations.
- **Key Analytical Questions:**
  - **BQ1:** How do full-year revenues (2021 vs. 2022) and comparable YTD windows (Jan 1–Mar 8 across 2021, 2022, and 2023) perform?
  - **BQ2:** Which shopping malls dominate total revenue, and how concentrated is performance across the 10-mall portfolio?
  - **BQ3:** Which product categories drive revenue versus transaction volume (footfall)?
  - **BQ4:** Are there statistically significant differences in spending, category mix, or payment methods across `age_group` and `gender`?
  - **BQ5:** How do payment preferences (`Cash`, `Credit Card`, `Debit Card`) behave across `spend_tier` and age segments?

## Dataset & Data Sources

The project analyzes a single flat POS transaction CSV (`customer_shopping_data.csv`) ingested into DuckDB (`shopping_analytics.duckdb`) and enriched into a 26-column analytical mart (`mart_transactions`), which is also exported as a cleaned CSV deliverable (`customer_shopping_cleaned.csv`) while keeping the raw source file intact.

| Dataset | Source | Period | Rows | Columns | Format |
|---|---|---|---|---|---|
| [customer_shopping_data.csv](dataset/customer_shopping_data.csv) | Raw POS transaction records (10 Istanbul malls) | 2021-01-01 to 2023-03-08 | 99,457 | 10 | CSV |
| [customer_shopping_cleaned.csv](dataset/customer_shopping_cleaned.csv) | Exported analytical mart (`mart_transactions`) | 2021-01-01 to 2023-03-08 | 99,457 | 26 | CSV |
| `shopping_analytics.duckdb` | Local DuckDB analytical database (`raw`, `clean`, `mart`, `views`) | 2021-01-01 to 2023-03-08 | 99,457 | 26 | DuckDB |

## Tech Stack

| Category | Technology | Purpose |
|---|---|---|
| Query & Modeling Language | SQL | Schema DDL, data quality profiling, cleaning, feature engineering, CTE & window analytics, and reporting views |
| Analytical Database Engine | DuckDB | High-speed local SQL execution (`raw_transactions`, `clean_transactions`, `mart_transactions`) and read-only dashboard backend |
| Statistical Validation | Python & SciPy | Chi-Square independence tests, Kruskal-Wallis tests, and Pearson/Spearman correlation verification |
| Dashboard Frontend | Next.js, TypeScript, Tailwind CSS | Full-height dark-mode single-page analytics application with global cross-filtering and sortable matrices |
| Data Visualization | Recharts & Lucide React | Interactive area trends, grouped bars, composed Pareto curves, YTD comparisons, and KPI iconography |
| Executive Presentation | Canva | 15-slide executive storytelling deck exported to `.pptx` and `.pdf` deliverables |

## Analytical Workflow

| No. | Workflow | Status | Documentation |
|---|---|---|---|
| 1 | Business Understanding | Mandatory \| Completed | [01. Business Understanding.md](reports/01.%20Business%20Understanding.md) |
| 2 | Data Understanding & Inspection | Mandatory \| Completed | [02. Data Understanding.md](reports/02.%20Data%20Understanding.md) |
| 3 | Data Profiling & Quality Assessment | Mandatory \| Completed | [03. Data Profiling & Quality Assessment.md](reports/03.%20Data%20Profiling%20&%20Quality%20Assessment.md) |
| 4 | Data Cleaning | Conditional \| Completed | [04. Data Cleaning.md](reports/04.%20Data%20Cleaning.md) |
| 5 | Data Transformation & Preparation | Conditional \| Completed | [05. Data Transformation.md](reports/05.%20Data%20Transformation.md) |
| 6 | Exploratory Data Analysis (EDA) | Mandatory \| Completed | [06. Exploratory Data Analysis.md](reports/06.%20Exploratory%20Data%20Analysis.md) |
| 7 | Statistical Analysis | Conditional \| Completed | [07. Data Analysis.md](reports/07.%20Data%20Analysis.md) |
| 8 | Data Visualization | Mandatory \| Completed | [08. Data Visualization.md](reports/08.%20Data%20Visualization.md) |
| 9 | Insight Generation & Interpretation | Mandatory \| Completed | [09. Business Insights & Recommendations.md](reports/09.%20Business%20Insights%20&%20Recommendations.md) |
| 10 | Reporting & Business Recommendation | Mandatory \| Completed | [10. Data Analysis Presentation.md](reports/10.%20Data%20Analysis%20Presentation.md) |

## Data Cleaning

Data profiling in [03_data_quality.sql](scripts/03_data_quality.sql) confirmed 100% completeness (0 nulls across 994,570 cells), 0 duplicate invoices or customers, and 0 leading/trailing whitespace anomalies. However, empirical unit-price checks revealed that the source `price` column represents the transaction `line_total` (`unit_price * quantity`), `invoice_date` was stored as a `D/M/YYYY` string, and 5,024 high-value transactions exceeded the Tukey IQR upper fence (`2,932.63`).

| Issue / Audit Check | Scope & Finding | Cleaning Action | Verification Outcome |
|---|---|---|---|
| String Date Format (`invoice_date`) | 99,457 rows stored as `D/M/YYYY` text | Parsed with `STRPTIME(TRIM(invoice_date), '%d/%m/%Y')` to `DATE` | 0 parsing failures (`TRY_STRPTIME`) |
| Semantic Ambiguity (`price`) | `price` equals `unit_price * quantity` across all 8 categories | Renamed to `line_total` and derived `unit_price = ROUND(price / quantity, 2)` | 0 mismatches (`unit_price * quantity <> line_total`) |
| Whitespace & Domain Bounds | 6 categorical/ID columns + numeric bounds | Applied `TRIM(...)` and SQL `CHECK` constraints (`age 18–100`, `quantity > 0`, `line_total > 0`) | 99,457 / 99,457 rows reconciled |
| Upper IQR Outliers (`> 2,932.63`) | 5,024 rows (5.05%) in `Shoes` (qty 5) and `Technology` (qty 3–5) | Retained 100% of valid high-ticket revenue and flagged via `is_price_outlier_iqr` | Total revenue preserved at `68,551,365.91` |

1. Isolate raw source ingestion inside `raw_transactions` ([02_load_data.sql](scripts/02_load_data.sql)) without modifying `customer_shopping_data.csv`.
2. Execute transactional cleaning into `clean_transactions` ([04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql)) with `PRIMARY KEY (invoice_no)` and `UNIQUE (customer_id)`.
3. Reconcile pre- and post-cleaning row counts (`99,457`), total revenue (`68,551,365.91`), and total units (`298,712`) with zero variance.

## Data Transformation & Preparation

Following validation in `clean_transactions`, [04_cleaning_transformation.sql](scripts/04_cleaning_transformation.sql) constructs the 26-column analytical table `mart_transactions` and [07_views.sql](scripts/07_views.sql) defines seven reusable SQL views to standardize KPI definitions across exploratory analysis and the live dashboard.

| Derived Feature | Transformation Logic | Analytical Purpose |
|---|---|---|
| Calendar Attributes | `invoice_year`, `invoice_quarter`, `year_quarter`, `year_month`, `day_of_week_num`, `is_weekend` | Prevent lexicographical date sorting and enable weekday vs. weekend analysis |
| `is_partial_year_2023` | `EXTRACT(YEAR FROM invoice_date) = 2023` | Flag 67-day 2023 coverage to enforce apples-to-apples YTD comparisons |
| `age_group` | 5 demographic brackets (`18-25`, `26-35`, `36-45`, `46-55`, `56-69`) | Segment shopping volume, category preference, and payment behavior |
| `basket_tier` | `Single (1)`, `Medium (2-3)`, `Bulk (4-5)` based on `quantity` | Quantify revenue concentration from multi-unit baskets |
| `spend_tier` | `Low (<100)`, `Mid (100-499)`, `High (500-1,499)`, `Premium (>=1,500)` | Test payment channel mix across ticket sizes |

1. Materialize calendar dimensions, partial-year flags, and behavioral tiers from `clean_transactions` into `mart_transactions`.
2. Create analytical reporting views (`vw_kpi_summary`, `vw_monthly_trends`, `vw_mall_performance`, `vw_category_performance`, `vw_demographic_segments`, `vw_payment_analysis`, `vw_mart_sales`).
3. Export `mart_transactions` to [customer_shopping_cleaned.csv](dataset/customer_shopping_cleaned.csv) for downstream reproducibility.

## Statistical Analysis

Because `line_total` is strongly right-skewed (`Mean = 689.26` vs. `Median = 203.30`, `Std. Dev = 941.18`), formal non-parametric Kruskal-Wallis tests, Chi-Square tests of independence, and correlation checks were conducted alongside SQL aggregations to test whether spending distributions or category choices differ across malls, demographics, or payment methods.

| Statistical Test | Variables Tested | Test Statistic | p-value | Analytical Conclusion ($\alpha = 0.05$) |
|---|---|---|---|---|
| Pearson Correlation | `age` vs. `line_total` | $r = 0.00169$ | `0.5932` | No linear correlation between age and spend |
| Spearman Correlation | `age` vs. `line_total` | $\rho = 0.00061$ | `0.8464` | No monotonic correlation between age and spend |
| Chi-Square Independence | `gender` $\times$ `category` | $\chi^2 = 7.57$ (df = 7) | `0.3722` | Independent; category mix is uniform across genders |
| Chi-Square Independence | `age_group` $\times$ `category` | $\chi^2 = 24.05$ (df = 28) | `0.6789` | Independent; category mix is uniform across age groups |
| Chi-Square Independence | `shopping_mall` $\times$ `category` | $\chi^2 = 46.94$ (df = 63) | `0.9349` | Independent; all 10 malls share a uniform category mix |
| Chi-Square Independence | `age_group` $\times$ `payment_method` | $\chi^2 = 1.87$ (df = 8) | `0.9849` | Independent; `Cash` remains ~44.5%–44.9% across all ages |
| Kruskal-Wallis Test | `line_total` across `shopping_mall` | $H = 4.17$ | `0.8999` | No significant difference in spend distribution across malls |
| Kruskal-Wallis Test | `line_total` across `gender` | $H = 0.00$ | `0.9885` | No significant difference in spend distribution by gender |
| Kruskal-Wallis Test | `line_total` across `payment_method` | $H = 0.23$ | `0.8907` | No significant difference in spend distribution by payment method |
| Kruskal-Wallis Test | `line_total` across `age_group` | $H = 1.90$ | `0.7541` | No significant difference in spend distribution across age groups |

```sql
-- Numeric correlation verification in DuckDB (scripts/05_eda.sql)
SELECT
    ROUND(CORR(age, line_total), 5) AS corr_age_line_total,
    ROUND(CORR(age, quantity), 5) AS corr_age_quantity,
    ROUND(CORR(age, unit_price), 5) AS corr_age_unit_price,
    ROUND(CORR(quantity, line_total), 5) AS corr_quantity_line_total
FROM mart_transactions;
```

## Data Dictionary

| Field | Data Type | Description |
|---|---|---|
| `invoice_no` | `VARCHAR` (PK) | Unique invoice identifier (`I` + 6 digits; 99,457 unique records) |
| `customer_id` | `VARCHAR` (UNIQUE) | Customer identifier with 1:1 mapping to `invoice_no` (`C` + 6 digits) |
| `invoice_date` | `DATE` | Parsed transaction date (`2021-01-01` to `2023-03-08`) |
| `shopping_mall` | `VARCHAR` | Name of the Istanbul shopping mall (10 distinct locations) |
| `category` | `VARCHAR` | Purchased product category (8 distinct categories) |
| `gender` | `VARCHAR` | Customer gender (`Female` or `Male`) |
| `age` / `age_group` | `INTEGER` / `VARCHAR` | Customer age (`18`–`69`) and derived 5-bracket age segment |
| `payment_method` | `VARCHAR` | Payment channel used (`Cash`, `Credit Card`, or `Debit Card`) |
| `quantity` / `basket_tier` | `INTEGER` / `VARCHAR` | Units purchased (`1`–`5`) and basket tier (`Single (1)`, `Medium (2-3)`, `Bulk (4-5)`) |
| `unit_price` | `DECIMAL(12,2)` | Derived category unit price (`ROUND(line_total / quantity, 2)`) |
| `line_total` / `spend_tier` | `DECIMAL(12,2)` / `VARCHAR` | Gross transaction value (`5.23`–`5,250.00`) and spend bracket (`Low` to `Premium`) |
| `is_price_outlier_iqr` | `BOOLEAN` | Tukey IQR upper-fence flag (`TRUE` when `line_total > 2,932.63`) |
| `is_partial_year_2023` | `BOOLEAN` | Calendar completeness flag (`TRUE` for 2023 partial-year records) |

## SQL Queries

Analytical queries are modularized across seven SQL scripts in [scripts/](scripts/), progressing from DDL schema creation ([01_schema.sql](scripts/01_schema.sql)) and CSV ingestion ([02_load_data.sql](scripts/02_load_data.sql)) to profiling, transformation, EDA, deep window-function analysis ([06_analysis.sql](scripts/06_analysis.sql)), and view definitions ([07_views.sql](scripts/07_views.sql)).

```sql
-- Apples-to-apples YTD comparison (Jan 1 - Mar 8 across 2021, 2022, 2023)
WITH ytd_window AS (
    SELECT
        invoice_year,
        COUNT(*) AS ytd_transactions,
        SUM(quantity) AS ytd_units,
        ROUND(SUM(line_total), 2) AS ytd_revenue,
        ROUND(AVG(line_total), 2) AS ytd_aov
    FROM mart_transactions
    WHERE (invoice_month < 3)
       OR (invoice_month = 3 AND EXTRACT(DAY FROM invoice_date) <= 8)
    GROUP BY invoice_year
)
SELECT
    invoice_year,
    ytd_transactions,
    ytd_units,
    ytd_revenue,
    ytd_aov,
    ROUND(
        100.0 * (ytd_revenue - LAG(ytd_revenue) OVER (ORDER BY invoice_year))
        / NULLIF(LAG(ytd_revenue) OVER (ORDER BY invoice_year), 0),
        2
    ) AS yoy_rev_growth_pct
FROM ytd_window
ORDER BY invoice_year;
```

```sql
-- Mall revenue ranking, cumulative Pareto share, and 2021->2022 YoY growth
WITH mall_base AS (
    SELECT
        shopping_mall,
        COUNT(*) AS transactions,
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
    total_revenue,
    ROUND(100.0 * total_revenue / SUM(total_revenue) OVER (), 2) AS rev_share_pct,
    ROUND(100.0 * SUM(total_revenue) OVER (ORDER BY total_revenue DESC ROWS UNBOUNDED PRECEDING)
        / SUM(total_revenue) OVER (), 2) AS cumulative_rev_pct,
    aov,
    ROUND(100.0 * (rev_2022 - rev_2021) / NULLIF(rev_2021, 0), 2) AS yoy_21_22_pct
FROM mall_base
ORDER BY rev_rank;
```

## Data Pipeline & ETL

The analytical pipeline follows a layered SQL architecture inside DuckDB so raw source data remains immutable while cleaned tables, enriched marts, CSV exports, and reporting views serve downstream analytics and the Next.js API in read-only mode.

```mermaid
flowchart TD
    A["dataset/customer_shopping_data.csv (99,457 rows, 10 cols)"] --> B["raw_transactions (02_load_data.sql)"]
    B --> C["Data Quality Audit (03_data_quality.sql)"]
    C --> D["clean_transactions (04_cleaning_transformation.sql)"]
    D --> E["mart_transactions (26 cols + behavioral tiers)"]
    E --> F["dataset/customer_shopping_cleaned.csv"]
    E --> G["7 Analytical Views (07_views.sql)"]
    E --> H["Next.js Read-Only API (/api/dashboard)"]
```

1. **Extract & Stage:** Load `customer_shopping_data.csv` with `all_varchar = true` and explicit casting into `raw_transactions`.
2. **Profile & Clean:** Validate completeness, uniqueness, unit prices, and IQR bounds, then standardize `DATE` and text fields into `clean_transactions`.
3. **Transform & Serve:** Engineer calendar dimensions, `age_group`, `basket_tier`, and `spend_tier` in `mart_transactions`, export `customer_shopping_cleaned.csv`, and expose parameterized DuckDB queries via `/api/dashboard`.

## Dashboard

The interactive dark-mode analytics dashboard provides retail portfolio executives and category managers with real-time visibility into gross revenue trends, category value asymmetry, 10-mall Pareto concentration, customer demographics, and payment channel behavior. Built with Next.js, TypeScript, Tailwind CSS, and Recharts, it queries DuckDB directly in read-only mode through parameterized SQL bindings.

![Interactive Mall Revenue & Customer Behavior Dashboard](dashboard/exports/dashboard_full-page.png)

The full-page layout pairs a persistent analytical navigation sidebar and five global cross-filters at the top with five executive KPI cards, followed by monthly and apples-to-apples YTD trend panels, a category revenue-versus-volume comparison, a 10-mall Pareto chart, demographic and payment/basket breakdowns, a sortable mall performance matrix, and embedded data-limitation notes.

**Key Performance Indicators (KPIs):**
- **Total Revenue:** `68,551,365.91` (`SUM(line_total)`) across all 99,457 invoices, with `+4.33%` comparable YTD YoY growth in 2023.
- **Total Transactions:** `99,457` unique receipts (`COUNT(DISTINCT invoice_no)`), with average customer age `43.4` years.
- **Total Units Sold & Basket Size:** `298,712` total units (`SUM(quantity)`), averaging `3.00` units per transaction.
- **Average Order Value (AOV) vs. Median:** Mean AOV of `689.26` compared against a median order value of `203.30`, highlighting a right-skewed spend distribution.
- **Top 3 Category Revenue Share:** `94.79%` exact (`64,983,071.53 / 68,551,365.91`; `94.80%` rounded sum of category shares) generated by `Clothing`, `Shoes`, and `Technology` from just `49.79%` of transactions.

**Interactive Features & Slicers:**
- **Global Multi-Dimension Slicers:** Dynamic filtering by Transaction Year (`2021`–`2023`), Shopping Mall (10 locations), Product Category (8 categories), Gender (`Female`, `Male`), and Payment Method (`Cash`, `Credit Card`, `Debit Card`).
- **Sortable 10-Mall Matrix:** Client-side sorting across transactions, units sold, total revenue, revenue share, cumulative Pareto percentage, AOV, and 2021–2022 YoY growth.
- **Apples-to-Apples YTD & Daily Grid:** Dedicated 67-day calendar window (`Jan 1–Mar 8`) comparing 2021, 2022, and 2023 alongside Monday–Sunday transaction stability.
- **Sidebar Section Navigation:** Quick-jump navigation across Executive Summary, Trends & YTD, Malls & Categories, Demographics & Payments, and Insights & Recommendations.

**Deliverable & Access Links:**
- **Dashboard Frontend Entry:** [page.tsx](dashboard/sql/src/app/page.tsx) & [DashboardClient.tsx](dashboard/sql/src/components/DashboardClient.tsx)
- **Parameterized SQL Query Layer:** [dashboardData.ts](dashboard/sql/src/lib/dashboardData.ts) & [route.ts](dashboard/sql/src/app/api/dashboard/route.ts)
- **Analytical SQL Views:** [07_views.sql](scripts/07_views.sql)
- **Full-Page Dashboard Export:** [dashboard_full-page.png](dashboard/exports/dashboard_full-page.png)

## Data Visualizations

Analytical findings and executive recommendations are structured across 15 presentation slides (`Slide 01` through `Slide 15`) designed to communicate data quality, statistical rigor, and commercial priorities clearly:

### Slide 01 — Cover: Mall Revenue & Customer Behavior Analysis

![Slide 01 — Cover: Mall Revenue & Customer Behavior Analysis](screenshots/Slide%2001.webp)

The opening cover slide establishes the project title (`Mall Revenue & Customer Behavior Analysis`), analysis year (`2026`), and author attribution (`Yohanes Dimas Pratama — Data Analyst`) in a high-contrast dark theme matching the interactive dashboard. Its minimalist visual framing sets an executive tone before transitioning into quantitative KPIs and analytical findings.

### Slide 02 — Executive Summary

![Slide 02 — Executive Summary](screenshots/Slide%2002.webp)

This summary card grid consolidates six headline metrics from the full investigation: `99,457` transactions, `68.55M` total revenue, `94.80%` revenue share from the top three categories, `75.08%` revenue concentration across the top five malls, `+4.33%` comparable YTD growth in 2023, and `44.79%` cash payment share. Presenting these figures together allows decision-makers to grasp portfolio concentration and momentum immediately.

### Slide 03 — Business Context & Problem Statement

![Slide 03 — Business Context & Problem Statement](screenshots/Slide%2003.webp)

The context slide maps the 10 Istanbul shopping malls across the 2021–2023 timeframe and highlights two structural constraints: partial-year coverage ending March 8, 2023, and a strict 1:1 relationship between `customer_id` and `invoice_no`. Framing these constraints upfront clarifies why the analysis focuses on comparable YTD windows and transaction-level behavior rather than repeat-customer retention.

### Slide 04 — Business Objectives & Analytical Questions

![Slide 04 — Business Objectives & Analytical Questions](screenshots/Slide%2004.webp)

This slide organizes the inquiry around five core business questions (`BQ1`–`BQ5`) linked to seven measurable KPIs (`Revenue`, `AOV`, `Median`, `Basket Size`, `YoY`, `Volume`, and `Mix`). Aligning every question directly with standardized metrics ensures that subsequent SQL queries and statistical tests remain focused on actionable portfolio decisions.

### Slide 05 — Dataset Overview & Scope

![Slide 05 — Dataset Overview & Scope](screenshots/Slide%2005.webp)

The dataset scope slide documents the `99,457` transaction rows and `10` source attributes while highlighting the critical empirical verification that `price = unit_price * quantity`. Summarizing key column roles (`invoice_no`, `customer_id`, `category/mall`, `quantity/price`) demonstrates that revenue calculations were reconciled before any modeling took place.

### Slide 06 — Data Quality & Preparation

![Slide 06 — Data Quality & Preparation](screenshots/Slide%2006.webp)

The data quality slide reports `100%` completeness, `0` duplicate records, and `100%` before-and-after reconciliation across the cleaning pipeline. It also illustrates the explicit four-stage decision flow showing why `5,024` upper IQR outliers (`> 2,932.63`) in `Shoes` and `Technology` were flagged rather than deleted, preserving valid high-ticket revenue.

### Slide 07 — Analytical Methodology & Approach

![Slide 07 — Analytical Methodology & Approach](screenshots/Slide%2007.webp)

This methodology diagram traces the data progression from `RAW DATA` and `CLEAN DATA` to `MART_TRANSACTIONS` and `INSIGHT & ACTION`, supported by Pareto concentration analysis, Chi-Square independence tests, and Kruskal-Wallis distribution tests. Specifying the `Jan 1–Mar 8` YTD comparison window reinforces methodological fairness across incomplete fiscal years.

### Slide 08 — Overall Performance Overview

![Slide 08 — Overall Performance Overview](screenshots/Slide%2008.webp)

Combining a yearly revenue bar chart (`2021`, `2022`, and `YTD 2023`) with macro KPI cards, this slide contrasts full-year stability (`~31.3M` in 2021 and 2022) with the `68.55M` cumulative revenue across `298,712` units and `99,457` receipts. Placing the mean AOV (`689.26`) beside the median (`203.30`) visually signals the strong right-skew created by high-ticket categories.

### Slide 09 — Key Findings I: Category Dominance & Basket Size

![Slide 09 — Key Findings I: Category Dominance & Basket Size](screenshots/Slide%2009.webp)

The donut and bar visualizations demonstrate extreme value asymmetry: `Clothing` (`45.3%`), `Shoes` (`26.5%`), and `Technology` (`23.0%`) generate `94.80%` of revenue, while the remaining five categories share just `5.2%`. Alongside this, the basket-tier bar chart shows that `Bulk (4–5)` unit transactions generate `59.99%` of total revenue despite representing roughly `40%` of receipts.

### Slide 10 — Key Findings II: Pareto 10 Shopping Malls

![Slide 10 — Key Findings II: Pareto 10 Shopping Malls](screenshots/Slide%2010.webp)

This horizontal Pareto breakdown reveals that the top five malls (`Mall of Istanbul`, `Kanyon`, `Metrocity`, `Metropol AVM`, and `Istinye Park`) produce `75.08%` of total revenue, while the remaining five malls contribute `24.92%`. Noting that `Emaar Square Mall` holds the highest AOV (`704.72`) despite a `-8.68%` YoY drop—and a non-significant Kruskal-Wallis AOV test (`p = 0.90`)—proves that mall disparities are traffic-driven.

### Slide 11 — Key Findings III: Demographic Segments & Payment Behavior

![Slide 11 — Key Findings III: Demographic Segments & Payment Behavior](screenshots/Slide%2011.webp)

The demographic and payment slide contrasts female (`59.7%`) versus male (`40.3%`) revenue shares alongside cash (`44.79%`) versus non-cash (`55.21%`) adoption, highlighting the `56–69` age group at `26.61%` of revenue. With Chi-Square payment independence yielding `p > 0.25`, it confirms that cash dominance persists uniformly across age brackets and even high-value purchases.

### Slide 12 — Business Insights & Implications

![Slide 12 — Business Insights & Implications](screenshots/Slide%2012.webp)

Three numbered insight cards distill the quantitative findings into strategic levers: mall inequality is driven by transaction volume rather than AOV, high-traffic `F&B` and `Cosmetics` shoppers represent an untapped cross-sell funnel for top-3 categories, and heavy cash usage creates operational efficiency and financing opportunities. Each insight directly bridges empirical evidence to commercial execution.

### Slide 13 — Business Recommendations & Action Plan

![Slide 13 — Business Recommendations & Action Plan](screenshots/Slide%2013.webp)

The action plan prioritizes four initiatives (`P1` and `P2`): cross-sell vouchers converting `Food & Beverage`/`Cosmetics` traffic toward `Clothing`/`Shoes`, multi-unit incentives lifting 3-unit baskets into `4+` units, `0%` installment and cashback partnerships on tickets `>= 1,500`, and localized footfall audits for `Emaar Square Mall` and `Metropol AVM`. Grouping actions by priority and timeline gives operational teams a clear rollout sequence.

### Slide 14 — Conclusion & Next Steps

![Slide 14 — Conclusion & Next Steps](screenshots/Slide%2014.webp)

The conclusion slide synthesizes the core strategic focus around traffic growth, basket expansion, and cashless conversion, recommending controlled A/B pilots across one or two malls before portfolio-wide deployment. It also explicitly states the key analytical limitation that all observed patterns are descriptive and associative rather than causal.

### Slide 15 — Appendix: Statistical Tests & Methodological Notes

![Slide 15 — Appendix: Statistical Tests & Methodological Notes](screenshots/Slide%2015.webp)

The final appendix slide documents the statistical audit summary—Chi-Square payment independence (`p > 0.25`), Kruskal-Wallis AOV comparison (`p = 0.90`), and descriptive Pearson/Spearman correlations—alongside core data assumptions. Recording currency assumptions, partial-year 2023 handling, and IQR outlier retention ensures full transparency for technical reviewers.

## Key Findings & Insights

- **Extreme Category Value Asymmetry:** `Clothing`, `Shoes`, and `Technology` account for nearly all gross revenue despite generating fewer than half of total store receipts.
- **Traffic-Driven Mall Concentration:** Half of the 10 malls generate three-quarters of total revenue, yet AOV and category mix remain statistically indistinguishable across all 10 locations.
- **Rebounding 2023 Momentum & Bulk Basket Leverage:** Comparable YTD revenue accelerated in early 2023 after slight contraction in early 2022, while 4–5 unit purchases drive three-fifths of revenue.
- **Persistent Cash Preference on High-Ticket Orders:** Nearly 45% of `Premium (>=1,500)` transactions are still settled in cash across every age bracket.

| Finding | Evidence / Metric | Interpretation |
|---|---|---|
| Top 3 Category Dominance | `94.80%` revenue (`64.98M`) from `49.79%` of transactions (`Clothing` `45.33%`, `Shoes` `26.46%`, `Technology` `23.01%`) | `F&B` (`14.86%` tx / `0.34%` rev) and `Cosmetics` (`15.18%` tx / `2.70%` rev) act as traffic anchors rather than direct revenue engines |
| Pareto Top 5 Mall Share | `75.08%` of revenue from Top 5 malls; Kruskal-Wallis AOV `H = 4.17`, `p = 0.8999`; Chi-Square category `p = 0.9349` | Revenue disparity across malls is entirely driven by customer transaction volume, not basket value or merchandise mix |
| Emaar Square Mall Divergence | Highest AOV (`704.72`), yet `-8.68%` YoY revenue decline in 2022 (`Metropol AVM` `-4.32%`) | Declining malls retain strong per-ticket purchasing power, pointing to a localized footfall or traffic acquisition issue |
| YTD 2023 Acceleration | `Jan 1–Mar 8` revenue rose `+4.33%` YoY in 2023 (`5.86M` vs. `5.62M` in 2022), reversing `-1.04%` YTD 2022 | Early 2023 demand shows renewed top-line momentum when measured on an apples-to-apples 67-day window |
| Bulk Basket Contribution | `Bulk (4-5)` units = `59.99%` of revenue (`39.93%` of tx); `Single (1)` = `6.55%` of revenue | Moving `Medium (2-3)` baskets (`33.46%` rev) up by 1–2 units creates substantial revenue leverage |
| Demographic & Payment Uniformity | `Female` = `59.71%` rev (volume-driven; Kruskal-Wallis `p = 0.9885`); `Cash` = `44.91%` in `Premium (>=1,500)` | Demographic spend differences come from visit share, while high-ticket cash reliance indicates an uncaptured credit/installment opportunity |

## Reporting & Business Recommendations

Quantitative validation across all 10 analytical stages shows that portfolio growth hinges on increasing qualified transaction traffic at lagging locations, nudging mid-sized baskets into bulk tiers, converting high-frequency `Food & Beverage` and `Cosmetics` visitors into high-ticket categories, and shifting large cash purchases onto bank-partnered card programs. Because the dataset lacks COGS, promotional spend, and repeat-customer IDs, all initiatives should be validated via controlled A/B pilots before full rollout.

1. **Launch Cross-Sell Vouchers from High-Traffic Categories (Priority: P1):** Issue minimum-spend discount vouchers for `Clothing` and `Shoes` on `Food & Beverage` and `Cosmetics` receipts (30.04% of total traffic, 3.04% of revenue) during a 3-month Q1–Q2 pilot, tracking voucher redemption rate and blended AOV.
2. **Introduce Multi-Unit Quantity Tier Incentives (Priority: P1):** Deploy "Buy 3, Unlock Tier Bonus / 4th-Unit Discount" promotions targeting `Medium (2-3)` shoppers to shift average basket size from `3.00` toward `3.20+` units and expand the `Bulk (4-5)` revenue share (`59.99%`).
3. **Establish 0% Installment & Card Cashback Partnerships for `>= 1,500` Tickets (Priority: P2):** Partner with issuing banks to incentivize `Credit Card` conversion on `Technology` and `Shoes` purchases where `Cash` still accounts for `44.91%` of `Premium` transactions, monitoring card share and MDR/subsidy cost ratios.
4. **Conduct Footfall & Campaign Audits at `Emaar Square Mall` and `Metropol AVM` (Priority: P2):** Audit local foot traffic, tenant mix, and promotional calendars within 30–60 days to reverse 2022 YoY transaction declines (`-8.68%` and `-4.32%`) while preserving `Emaar Square Mall`'s industry-leading `704.72` AOV.

## Analysis Presentation

Executive findings, statistical test summaries, and prioritized action plans are packaged into a 15-slide presentation deliverable exported in both editable PowerPoint and distribution-ready PDF formats:

- **Summary of Contents:** Cover slide, executive KPI summary, business context & constraints, 5 business questions, dataset & quality audit, analytical methodology, overall performance, category/Pareto/demographic deep dives, strategic insights, prioritized P1/P2 action plan, conclusion, and statistical appendix.
- **PowerPoint Deck:** [Mall Revenue & Customer Behavior Analysis.pptx](presentation/Mall%20Revenue%20&%20Customer%20Behavior%20Analysis.pptx)
- **PDF Presentation:** [Mall Revenue & Customer Behavior Analysis.pdf](presentation/Mall%20Revenue%20&%20Customer%20Behavior%20Analysis.pdf)

## Reproducibility & Execution

Reproducing the SQL pipeline and running the interactive Next.js analytics dashboard locally requires DuckDB CLI and Node.js. All SQL scripts execute sequentially from the repository root against `dataset/shopping_analytics.duckdb`, and the dashboard reads that database in read-only mode.

1. Rebuild the DuckDB analytical database (`raw_transactions`, `clean_transactions`, `mart_transactions`, `dataset/customer_shopping_cleaned.csv`, and all seven reporting views) from the repository root:
   ```bash
   duckdb dataset/shopping_analytics.duckdb < scripts/01_schema.sql
   duckdb dataset/shopping_analytics.duckdb < scripts/02_load_data.sql
   duckdb dataset/shopping_analytics.duckdb < scripts/03_data_quality.sql
   duckdb dataset/shopping_analytics.duckdb < scripts/04_cleaning_transformation.sql
   duckdb dataset/shopping_analytics.duckdb < scripts/07_views.sql
   ```
2. Run the exploratory and deep analytical SQL queries against the rebuilt database:
   ```bash
   duckdb dataset/shopping_analytics.duckdb < scripts/05_eda.sql
   duckdb dataset/shopping_analytics.duckdb < scripts/06_analysis.sql
   ```
3. Install dashboard dependencies and start the interactive analytics dashboard:
   ```bash
   cd dashboard/sql
   npm install
   npm run dev
   ```
4. Open `http://localhost:3000` in a browser to explore the interactive slicers, charts, and sortable mall performance matrix.

## Contributing

Contributions that enhance SQL query coverage, statistical tests, or interactive dashboard visualizations are welcome through the standard pull request workflow:

1. Fork the repository.
2. Create a branch for the change.
3. Make the changes.
4. Validate or test the changes when applicable.
5. Commit and push the branch.
6. Open a pull request with a clear explanation.

## License

This project is licensed under the MIT License.
See the [LICENSE](LICENSE) file for details.

## Author & Contact

**Yohanes Dimas Pratama**

- GitHub: [github.com/weztcy](https://github.com/weztcy)
- Portfolio: [yohanesdimas.com](https://yohanesdimas.com)
- LinkedIn: [linkedin.com/in/yohanes-dimas](https://www.linkedin.com/in/yohanes-dimas)
