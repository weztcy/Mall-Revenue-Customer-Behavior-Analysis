# Portfolio Project Data — Mall Revenue & Customer Behavior Analysis

- **Category:** `data-analysis` (`Data Analytics`)
- **Accent Color:** `emerald`
- **Target Assets Folder:** `public/images/projects/mall_revenue_customer_behavior/`
- **Required Local Images:** `banner.webp`, `slide01.webp` .. `slide15.webp`

## TypeScript Data (`ProjectCaseStudy`)

```typescript
{
  "id": "mall-revenue-customer-behavior-analysis",
  "code": "PRO-79 // DA-10",
  "title": "Mall Revenue & Customer Behavior Analysis",
  "category": "data-analysis",
  "categoryLabel": "Data Analytics",
  "year": "2026",
  "status": "Completed",
  "accentColor": "emerald",
  "repoUrl": "https://github.com/weztcy/Mall-Revenue-Customer-Behavior-Analysis",
  "license": "MIT License",
  "banner": "/images/projects/mall_revenue_customer_behavior/banner.webp",
  "summary": "SQL and DuckDB analytics across 99,457 Istanbul mall invoices uncovering 94.80% category dominance, 75.08% Pareto share, and +4.33% YTD growth.",
  "projectDescription": "An end-to-end retail analytics investigation of 99,457 POS invoices across 10 Istanbul malls (2021–2023) using DuckDB SQL, SciPy non-parametric validation, and a Next.js analytics dashboard to uncover Pareto concentration, category asymmetry, YTD growth, and cashless opportunities.",
  "architectureSummary": "Raw CSV -> DuckDB SQL Cleaning & Analytical Mart -> Non-Parametric Statistical Testing -> Read-Only Next.js Dashboard & Executive Deck",
  "techStack": [
    "SQL",
    "DuckDB",
    "Python",
    "SciPy",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "Recharts",
    "Canva"
  ],
  "telemetryMatrix": {
    "projectType": "SQL & Interactive BI Analytics",
    "targetPlatform": "DuckDB & Next.js Dashboard",
    "primaryDomain": "Multi-Mall Retail Analytics",
    "architecturePipeline": "Raw -> Clean -> Mart -> Views -> UI",
    "testingAndAudit": "Verified",
    "projectStatus": "Completed",
    "projectYear": "2026"
  },
  "dataAnalyticsProjectInfo": {
    "projectType": "SQL Analytical Pipeline & Interactive Dashboard",
    "developmentStatus": "Completed",
    "analysisYear": "2026",
    "dataDomain": "Multi-Mall Retail & Consumer Behavior",
    "projectCategory": "Data Analytics"
  },
  "dataAnalyticsBusinessContext": "Retail portfolio leaders across 10 Istanbul malls lack structured visibility into revenue concentration, category value versus footfall, and partial-year 2023 momentum. With unique 1:1 customer receipts and 67-day 2023 data, naive averages distort inventory and promotional allocation.",
  "dataAnalyticsAnalyticalObjectives": [
    {
      "title": "Apples-to-Apples YTD & Full-Year Trend",
      "description": "Measure full-year 2021 vs. 2022 performance and isolate an identical Jan 1–Mar 8 YTD window across 2021, 2022, and 2023 to avoid partial-year bias.",
      "targetMetric": "YTD YoY Revenue Growth (%)"
    },
    {
      "title": "Mall Portfolio Pareto Concentration",
      "description": "Quantify revenue concentration across 10 shopping malls and determine whether gaps stem from customer footfall or average order value.",
      "targetMetric": "Cumulative Revenue Share (%)"
    },
    {
      "title": "Category Volume vs. Value Asymmetry",
      "description": "Compare transaction share against gross revenue contribution across all 8 product categories and 3 basket quantity tiers.",
      "targetMetric": "Top-3 Category Revenue Share (%)"
    },
    {
      "title": "Demographic & Payment Independence",
      "description": "Test whether spending distributions, category mix, and payment preferences differ significantly across gender, age groups, malls, and spend tiers.",
      "targetMetric": "Chi-Square & Kruskal-Wallis p-value"
    }
  ],
  "dataAnalyticsDatasetOverview": {
    "dataSource": "dataset/customer_shopping_data.csv & dataset/shopping_analytics.duckdb",
    "dataPeriod": "2021-01-01 to 2023-03-08",
    "recordsCount": "99,457 Records",
    "variablesCount": "10 Raw Columns / 26 Analytical Mart Columns",
    "description": "Invoice-level retail POS transactions spanning 10 Istanbul shopping malls, 8 product categories, 3 payment channels, and customers aged 18 to 69, enriched into clean and mart layers."
  },
  "dataAnalyticsDataPreparation": [
    {
      "step": "01",
      "title": "Date Parsing & String Standardization",
      "description": "Converted D/M/YYYY string dates into SQL DATE via STRPTIME with zero parsing failures and trimmed all categorical and identifier fields.",
      "badge": "Standardized"
    },
    {
      "step": "02",
      "title": "Price Semantics & Unit Price Derivation",
      "description": "Verified mathematically that source price equals line_total (unit_price * quantity), renamed price to line_total, and derived unit_price with zero reconciliation mismatch.",
      "badge": "Reconciled"
    },
    {
      "step": "03",
      "title": "Tukey IQR Outlier Flagging Without Deletion",
      "description": "Identified 5,024 high-ticket transactions above 2,932.63 in Shoes and Technology and retained 100% of valid revenue using is_price_outlier_iqr.",
      "badge": "Outlier Audit"
    },
    {
      "step": "04",
      "title": "Calendar, Partial-Year & Behavioral Feature Engineering",
      "description": "Engineered year_month, is_weekend, is_partial_year_2023, age_group, basket_tier, and spend_tier inside mart_transactions and exported customer_shopping_cleaned.csv.",
      "badge": "Feature Mart"
    }
  ],
  "analyticalMethodology": {
    "summary": "The investigation pairs modular DuckDB SQL (CTEs, window functions, Pareto ranking, and 67-day YTD windowing) with non-parametric Kruskal-Wallis tests, Chi-Square independence tests, and Pearson/Spearman correlations to validate right-skewed spend distributions.",
    "methods": [
      {
        "name": "Apples-to-Apples YTD Windowing",
        "description": "Filters calendar dates to Jan 1–Mar 8 across 2021, 2022, and 2023 via SQL CTEs and LAG window functions for unbiased year-over-year growth.",
        "badge": "Time Series"
      },
      {
        "name": "Pareto Concentration Ranking",
        "description": "Computes cumulative revenue share across 10 malls using SUM OVER window frames alongside per-mall YoY 2021–2022 growth.",
        "badge": "Pareto Analysis"
      },
      {
        "name": "Chi-Square Independence Testing",
        "description": "Tests categorical independence across gender, age_group, shopping_mall, category, and payment_method using contingency tables.",
        "badge": "Hypothesis Test"
      },
      {
        "name": "Kruskal-Wallis Distribution Testing",
        "description": "Evaluates non-parametric differences in right-skewed line_total distributions across malls, genders, age groups, and payment channels.",
        "badge": "Non-Parametric"
      }
    ]
  },
  "analysisWorkflow": {
    "summary": "End-to-end 10-stage analytical workflow progressing from problem framing and DuckDB SQL modeling through statistical verification, interactive dashboard engineering, and executive presentation.",
    "steps": [
      {
        "stepNumber": "01",
        "phase": "Problem Framing",
        "title": "Business Understanding",
        "description": "Defined 5 analytical questions, 7 KPIs, partial-year 2023 guardrails, and 1:1 customer_id scope boundaries."
      },
      {
        "stepNumber": "02",
        "phase": "Schema Inspection",
        "title": "Data Understanding",
        "description": "Audited 99,457 rows and proved empirically that price represents line_total rather than unit price."
      },
      {
        "stepNumber": "03",
        "phase": "Quality Audit",
        "title": "Data Profiling & Quality Assessment",
        "description": "Verified 100% completeness, zero duplicates, fixed per-category unit pricing, and 5,024 valid upper-IQR records."
      },
      {
        "stepNumber": "04",
        "phase": "SQL Cleaning",
        "title": "Data Cleaning",
        "description": "Built clean_transactions with SQL DATE types, domain CHECK constraints, and 100% revenue reconciliation (68,551,365.91)."
      },
      {
        "stepNumber": "05",
        "phase": "Feature Engineering",
        "title": "Data Transformation",
        "description": "Constructed 26-column mart_transactions, behavioral tiers, 7 analytical views, and customer_shopping_cleaned.csv."
      },
      {
        "stepNumber": "06",
        "phase": "Exploration",
        "title": "Exploratory Data Analysis",
        "description": "Profiled univariate distributions, weekday stability, right-skewed AOV vs. median, and age-to-spend correlations."
      },
      {
        "stepNumber": "07",
        "phase": "Inference & SQL",
        "title": "Statistical & Deep SQL Analysis",
        "description": "Executed CTE/window queries and Chi-Square/Kruskal-Wallis tests confirming uniform AOV and category mix across malls."
      },
      {
        "stepNumber": "08",
        "phase": "BI Engineering",
        "title": "Interactive Dashboard",
        "description": "Built a read-only DuckDB-backed Next.js dark-mode dashboard with 5 slicers, 6 visual panels, and a sortable mall matrix."
      },
      {
        "stepNumber": "09",
        "phase": "Synthesis",
        "title": "Business Insights & Recommendations",
        "description": "Translated validated findings into prioritized P1/P2 initiatives covering cross-sell, bulk incentives, and cashless conversion."
      },
      {
        "stepNumber": "10",
        "phase": "Delivery",
        "title": "Executive Presentation",
        "description": "Produced and verified a 15-slide executive presentation deck exported as PPTX and PDF deliverables."
      }
    ]
  },
  "dataAnalyticsPresentationSlides": [
    {
      "slideNumber": 1,
      "title": "Cover: Mall Revenue & Customer Behavior Analysis",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide01.webp"
    },
    {
      "slideNumber": 2,
      "title": "Executive Summary & Headline KPIs",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide02.webp"
    },
    {
      "slideNumber": 3,
      "title": "Business Context & Problem Statement",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide03.webp"
    },
    {
      "slideNumber": 4,
      "title": "Business Objectives & Analytical Questions",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide04.webp"
    },
    {
      "slideNumber": 5,
      "title": "Dataset Overview & Scope",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide05.webp"
    },
    {
      "slideNumber": 6,
      "title": "Data Quality & Preparation Pipeline",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide06.webp"
    },
    {
      "slideNumber": 7,
      "title": "Analytical Methodology & Approach",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide07.webp"
    },
    {
      "slideNumber": 8,
      "title": "Overall Performance Overview",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide08.webp"
    },
    {
      "slideNumber": 9,
      "title": "Key Findings I: Category Dominance & Basket Size",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide09.webp"
    },
    {
      "slideNumber": 10,
      "title": "Key Findings II: Pareto 10 Shopping Malls",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide10.webp"
    },
    {
      "slideNumber": 11,
      "title": "Key Findings III: Demographic Segments & Payment Behavior",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide11.webp"
    },
    {
      "slideNumber": 12,
      "title": "Business Insights & Strategic Implications",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide12.webp"
    },
    {
      "slideNumber": 13,
      "title": "Business Recommendations & Action Plan",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide13.webp"
    },
    {
      "slideNumber": 14,
      "title": "Conclusion & Next Steps",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide14.webp"
    },
    {
      "slideNumber": 15,
      "title": "Appendix: Statistical Tests & Methodological Notes",
      "imageUrl": "/images/projects/mall_revenue_customer_behavior/slide15.webp"
    }
  ],
  "dataAnalyticsKeyFindings": [
    {
      "metricValue": "94.80%",
      "metricLabel": "Top 3 Category Share",
      "title": "Extreme Revenue Concentration in Three Core Categories",
      "description": "Clothing (45.33%), Shoes (26.46%), and Technology (23.01%) generate 64,983,071.53 out of 68,551,365.91 total revenue from only 49.79% of receipts, whereas Food & Beverage drives 14.86% of traffic for 0.34% of revenue.",
      "impactTag": "Category Mix"
    },
    {
      "metricValue": "75.08%",
      "metricLabel": "Top 5 Mall Share",
      "title": "Traffic-Driven Pareto Concentration Across 10 Malls",
      "description": "Top five malls led by Mall of Istanbul (20.21%) and Kanyon (20.00%) produce 75.08% of revenue, while Kruskal-Wallis AOV (p = 0.90) and Chi-Square category mix (p = 0.93) confirm uniform spend behavior per visit.",
      "impactTag": "Mall Portfolio"
    },
    {
      "metricValue": "+4.33%",
      "metricLabel": "YTD 2023 YoY Growth",
      "title": "Rebounding Early-2023 Momentum on Comparable Window",
      "description": "Apples-to-apples Jan 1–Mar 8 revenue expanded from 5,618,829.13 in 2022 to 5,862,235.10 in 2023, reversing the -1.04% YTD contraction seen in early 2022.",
      "impactTag": "Growth Momentum"
    },
    {
      "metricValue": "59.99%",
      "metricLabel": "Bulk Basket Share",
      "title": "Multi-Unit Baskets (4–5 Units) Dominate Revenue",
      "description": "Although quantity levels 1 through 5 appear evenly (~20% each), Bulk (4-5) receipts generate 59.99% of gross revenue compared to 6.55% from single-unit transactions.",
      "impactTag": "Basket Size"
    },
    {
      "metricValue": "44.91%",
      "metricLabel": "Premium Cash Share",
      "title": "Cash Dominance Persists Even on Premium Tickets",
      "description": "Cash remains the primary payment method across all ages (Chi-Square p = 0.9849) and accounts for 44.91% of Premium (>=1,500) transactions totaling 17,802,399.11.",
      "impactTag": "Payment Mix"
    }
  ],
  "recommendationsAndConclusion": {
    "recommendations": [
      {
        "title": "Cross-Sell Vouchers from High-Traffic Categories",
        "action": "Bundle minimum-spend Clothing and Shoes discount vouchers onto Food & Beverage and Cosmetics receipts (30.04% of total traffic) during a 3-month Q1–Q2 pilot.",
        "priority": "HIGH"
      },
      {
        "title": "Multi-Unit Basket Upgrade Promotions",
        "action": "Launch 'Buy 3, Unlock 4th-Unit Tier Bonus' offers targeting Medium (2-3) shoppers to lift average basket size from 3.00 toward 3.20+ units.",
        "priority": "HIGH"
      },
      {
        "title": "0% Installment & Card Cashback on Premium Tickets",
        "action": "Partner with issuing banks on Technology and Shoes purchases >= 1,500 to shift the 44.91% Premium cash share toward Credit Card financing.",
        "priority": "MEDIUM"
      },
      {
        "title": "Footfall & Local Campaign Audit at Declining Malls",
        "action": "Conduct a 30–60 day traffic and tenant audit at Emaar Square Mall (-8.68% YoY despite leading 704.72 AOV) and Metropol AVM (-4.32% YoY).",
        "priority": "STRATEGIC"
      }
    ],
    "conclusion": "Portfolio revenue disparity across Istanbul malls is driven by transaction volume rather than per-visit spending power, while 94.80% of revenue concentrates in three categories. Prioritizing traffic conversion, bulk-basket upgrades, and cashless installments via controlled A/B pilots offers the highest commercial leverage."
  },
  "dataAnalyticsSupportingFiles": [
    {
      "name": "Mall Revenue & Customer Behavior Analysis.pptx",
      "format": "PPTX"
    },
    {
      "name": "Mall Revenue & Customer Behavior Analysis.pdf",
      "format": "PDF"
    },
    {
      "name": "customer_shopping_data.csv",
      "format": "CSV"
    },
    {
      "name": "customer_shopping_cleaned.csv",
      "format": "CSV"
    },
    {
      "name": "shopping_analytics.duckdb",
      "format": "DUCKDB"
    },
    {
      "name": "01_schema.sql .. 07_views.sql",
      "format": "SQL"
    },
    {
      "name": "01. Business Understanding.md .. 10. Data Analysis Presentation.md",
      "format": "MD"
    },
    {
      "name": "dashboard_full-page.png",
      "format": "PNG"
    }
  ]
}
```
