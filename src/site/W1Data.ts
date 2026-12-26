/* first generated from src/constants/resumeData.js; the Medicare, truthtable and Funnel entries follow those repos' READMEs as of 2026-12-25 */
export type Project = { name: string; short: string; category: string; tagline: string; metric: { value: string; label: string }; arch: { stage: string; items: string[] }[]; decision: { chose: string; over: string; because: string }; highlights: string[]; tech: string[]; github: string; live: string | null; photo?: string };
export const PROJECTS: Project[] = [
 {
  "name": "PNWER Critical Minerals Supply Chain Dashboard",
  "short": "PNWER Critical Minerals",
  "category": "Analytics Engineering",
  "tagline": "Cross-border supply chain map of the Northwest's critical minerals, built for the Pacific NorthWest Economic Region and published as its public dashboard",
  "metric": {
   "value": "34",
   "label": "cross-border routes · 74 transport legs · 24 of 32 producing mines"
  },
  "arch": [
   {
    "stage": "Research",
    "items": [
     "Company filings · rail and port documents",
     "PNWER industry contacts"
    ]
   },
   {
    "stage": "Master",
    "items": [
     "Google Sheet · 35 tabs",
     "16 validation rules"
    ]
   },
   {
    "stage": "Model",
    "items": [
     "Sites → routes → legs → crossings",
     "Stable IDs · source per leg"
    ]
   },
   {
    "stage": "Sync",
    "items": [
     "Python · GitHub Actions hourly",
     "Version-controlled CSVs"
    ]
   },
   {
    "stage": "Serve",
    "items": [
     "Tableau Public · 8 pages"
    ]
   }
  ],
  "decision": {
   "chose": "Recording an undisclosed destination as \"Not disclosed\" and drawing unconfirmed legs dashed",
   "over": "Filling gaps with the most likely route",
   "because": "The dashboard is read by legislators and industry, so a plausible guess would be cited as fact. Continental's ore going to the Horne smelter came from a news report the company never confirmed, so it counts as Not disclosed. The gaps then show PNWER exactly where its members can fill in the rest."
  },
  "highlights": [
   "Designed an 8-page Tableau dashboard of 86 critical-mineral sites across 10 U.S. states and Canadian provinces and territories, which PNWER published as a public resource",
   "Modeled cross-border supply chains as a relational dataset joined on stable IDs, mapping 34 routes and 74 transport legs for 24 of the 32 producing mines, with every leg carrying its source, verification date and confidence; Red Dog's zinc alone travels 74 km by truck, 4,663 km by sea and 889 km by rail, crossing the Canada–U.S. border three times",
   "Built a stdlib-only Python sync, run hourly by GitHub Actions, that mirrors the 35-tab master Sheet into version-controlled CSVs, plus 16 validation rules and a 408-column data dictionary checked before every merge; handed off with a written guide and a 13-chapter tutorial series so PNWER staff maintain it without the team"
  ],
  "tech": [
   "Tableau",
   "Python",
   "GitHub Actions",
   "Google Sheets",
   "Data Modeling",
   "Data Validation",
   "Git"
  ],
  "github": "",
  "live": "https://public.tableau.com/app/profile/steven.myers6253/viz/PNWER_Critical_Minerals_2026/Home",
  "photo": "/images/projects/pnwer-dashboard-home.png"
 },
 {
  "name": "Medicare Reimbursement Gap Analyzer",
  "short": "Medicare Gap Analyzer",
  "category": "Data Engineering",
  "tagline": "Five years of CMS Medicare payment records in a medallion lakehouse, with a dashboard that runs SQL in your browser and no server behind it",
  "metric": {
   "value": "48.5M",
   "label": "Medicare records, five years · no server behind the dashboard"
  },
  "arch": [
   {
    "stage": "Ingest",
    "items": [
     "CMS provider-service files, 5 years",
     "Size, header and row count verified"
    ]
   },
   {
    "stage": "Bronze",
    "items": [
     "Delta Lake",
     "One partition per year"
    ]
   },
   {
    "stage": "Silver",
    "items": [
     "PySpark",
     "Typed, exact decimals"
    ]
   },
   {
    "stage": "Gold",
    "items": [
     "Star schema · provider history",
     "25 checks, run before the marts",
     "5 marts · yearly trend"
    ]
   },
   {
    "stage": "Serve",
    "items": [
     "Summary tables in Parquet",
     "DuckDB-WASM · in-browser"
    ]
   }
  ],
  "decision": {
   "chose": "DuckDB compiled to WebAssembly, with the browser as the query engine",
   "over": "a hosted API and database behind the dashboard",
   "because": "A served backend needs credentials and a subscription that can lapse, which is exactly what happened when my Azure subscription closed mid-project. Static hosting means a 90 KB payload covers every panel and the 56 MB of detail is read by HTTP range requests rather than downloaded, so the link cannot expire."
  },
  "highlights": [
   "Built a PySpark and Delta Lake pipeline (Bronze/Silver/Gold) over 48.5M Medicare records from five years, with incremental yearly loads that are safe to rerun and a type 2 history of 1.5M providers",
   "Deployed it as a scheduled Databricks serverless job that finds, downloads and verifies each new 3 GB government release; the first run loaded 9.8M rows unattended and matched the local build on all 13 tables compared",
   "Wrote 25 data-quality checks, each with a test proving it can fail, and 358 automated tests in GitHub Actions; a failed check stops the run before the reporting tables change"
  ],
  "tech": [
   "PySpark",
   "Delta Lake",
   "Databricks",
   "Unity Catalog",
   "SQL",
   "Python",
   "DuckDB",
   "WebAssembly",
   "GitHub Actions",
   "Terraform",
   "marimo"
  ],
  "github": "https://github.com/DiazSk/medicare-reimbursement-gap-analyzer",
  "live": "https://diazsk.github.io/medicare-reimbursement-gap-analyzer/"
 },
 {
  "name": "truthtable: Testing AI Data Agents",
  "short": "truthtable",
  "category": "Data Engineering + AI",
  "tagline": "A tested Medicare warehouse, and an exam that shows when AI agents get its numbers wrong and why",
  "metric": {
   "value": "77%",
   "label": "of answers right from a small free AI model, up from 60% · after 650 words of notes about the data"
  },
  "arch": [
   {
    "stage": "Ingest",
    "items": [
     "CMS files, 2023 + 2024 · 6.3 GB",
     "Typed, totals checked against the CSV"
    ]
   },
   {
    "stage": "Raw",
    "items": [
     "DuckDB · 19.4M rows"
    ]
   },
   {
    "stage": "Model",
    "items": [
     "dbt · 4 marts, one row per year",
     "46 tests · enforced contracts"
    ]
   },
   {
    "stage": "Ask",
    "items": [
     "4 AI agents · 60 questions, 2 wordings",
     "4 tools · read-only sandbox"
    ]
   },
   {
    "stage": "Grade",
    "items": [
     "Results compared, not SQL text",
     "Each failure labeled by cause"
    ]
   },
   {
    "stage": "Serve",
    "items": [
     "Static report · GitHub Pages"
    ]
   }
  ],
  "decision": {
   "chose": "Giving every provider and procedure one row per year",
   "over": "One current row per provider",
   "because": "Between 2023 and 2024, 18,326 providers moved state and 6,821 changed specialty, so one current row would rewrite 2023 with 2024's facts. The cost is real: a join that forgets the year doubles the money, and in my own test AI agents forgot it in 6 wrong answers."
  },
  "highlights": [
   "Built a DuckDB and dbt pipeline that turns 6.3 GB of Medicare files (19.4M rows) into tested tables in about 45 seconds on a laptop, with 46 data tests and CI that confirms 7 kinds of bad data stop the build",
   "Tested 4 AI agents on 120 items each and published all 1,960 graded answers; 650 words of notes about the data raised a local 8B model from 60% to 77% in a single run",
   "Found a type cast in my own loader that dropped $52,552 of $93.7B, which two matching queries had missed because both read the same column; fixed it, added a test against the source file, and regraded 1,600 answers with no grade changed"
  ],
  "tech": [
   "Python",
   "SQL",
   "DuckDB",
   "dbt",
   "MCP",
   "Ollama",
   "Claude Code",
   "GitHub Actions"
  ],
  "github": "https://github.com/DiazSk/truthtable",
  "live": "https://diazsk.github.io/truthtable/"
 },
 {
  "name": "NYC Taxi Data Lakehouse",
  "short": "NYC Taxi Lakehouse",
  "category": "Data Engineering",
  "tagline": "Cloud-native lakehouse processing 2.8M+ taxi records on AWS",
  "metric": {
   "value": "2.8M",
   "label": "clean records · 96.8% retention"
  },
  "arch": [
   {
    "stage": "Land",
    "items": [
     "S3 · raw Parquet"
    ]
   },
   {
    "stage": "ETL",
    "items": [
     "AWS Glue · PySpark"
    ]
   },
   {
    "stage": "Curated",
    "items": [
     "S3 · partitioned y/m"
    ]
   },
   {
    "stage": "Model",
    "items": [
     "dbt · staging + 3 marts"
    ]
   }
  ],
  "decision": {
   "chose": "AWS Glue (serverless managed Spark) for ETL",
   "over": "AWS Athena querying raw S3 Parquet directly with no ETL layer",
   "because": "Athena's $5/TB scan cost would compound across every dbt model run once the pipeline scales toward the full 100GB+ TLC catalog; Glue runs deduplication, schema normalization, and null-handling once at ingest, producing the 96.8% retention rate as a durable, guaranteed fact rather than a per-query assumption, at the cost of an explicit ETL step."
  },
  "highlights": [
   "Provisioned AWS cloud infrastructure (S3 data lake, Glue serverless Spark jobs, IAM roles) using Terraform IaC, enabling reproducible deployments across environments",
   "Processed 2,847,234 NYC taxi trip records (Parquet) through PySpark ETL on AWS Glue with null and quality filters, retaining 96.8% (2,756,432 clean records) partitioned by year/month",
   "Automated daily batch pipeline via Airflow DAG with GlueJobOperator; built dbt analytics layer (staging view + 3 mart tables) with data quality tests on distance, duration, and passenger ranges"
  ],
  "tech": [
   "Terraform",
   "AWS S3",
   "AWS Glue",
   "Apache Airflow",
   "PySpark",
   "dbt",
   "DuckDB",
   "marimo",
   "Docker"
  ],
  "github": "https://github.com/DiazSk/nyc-taxi-data-lakehouse",
  "live": null
 },
 {
  "name": "E-commerce Funnel Lakehouse",
  "short": "Funnel Lakehouse",
  "category": "Analytics Engineering",
  "tagline": "410.3M real clickstream events on Databricks, with tracking checks that were tested on months they had never seen",
  "metric": {
   "value": "+1.45pp",
   "label": "cart reach, Black Friday week · 95% CI +0.56 to +2.33"
  },
  "arch": [
   {
    "stage": "Ingest",
    "items": [
     "REES46 · 410.3M events, 7 months",
     "Each load recounted against its file"
    ]
   },
   {
    "stage": "Land",
    "items": [
     "PySpark → Delta · replaceWhere"
    ]
   },
   {
    "stage": "Model",
    "items": [
     "dbt · stg → fct + dimensions"
    ]
   },
   {
    "stage": "Marts",
    "items": [
     "Funnel daily",
     "Cart abandonment",
     "Tracking health"
    ]
   },
   {
    "stage": "Serve",
    "items": [
     "Static dashboard · GitHub Pages"
    ]
   }
  ],
  "decision": {
   "chose": "Starting the baseline on Nov 8, after finding a silent change in cart logging",
   "over": "My first published baseline, Oct 28 to Nov 24",
   "because": "Buying sessions with no cart event fell from 67.1% to 0.7% overnight. A baseline crossing that date put the lift at +2.5 pp; on fully tracked days it is +1.45. The wrong version still excluded zero, because a confidence interval can't detect a broken input."
  },
  "highlights": [
   "Loaded 410.3M REES46 clickstream events (Oct 2019 to Apr 2020) on Databricks Free Edition as one Workflows job defined in a Databricks Asset Bundle; each month's load is recounted against its source file and fails if the counts don't match, and re-running a month replaces it",
   "Found that the source silently changed its cart logging on Nov 8, 2019, corrected a published lift from +2.5 pp to +1.45 pp (95% CI +0.56 to +2.33), and moved every comparison to day-level intervals",
   "Built daily tracking checks, committed their thresholds, then scored them on five unseen months: 5 of 20 faulty days caught with 0 false alarms on 132 healthy days, and two blind spots found that newer rules now cover"
  ],
  "tech": [
   "Databricks",
   "Delta Lake",
   "PySpark",
   "dbt",
   "Unity Catalog",
   "Databricks Asset Bundles",
   "GitHub Actions",
   "pytest",
   "Python",
   "SQL"
  ],
  "github": "https://github.com/DiazSk/ecommerce-funnel-lakehouse",
  "live": "https://diazsk.github.io/ecommerce-funnel-lakehouse/"
 },
 {
  "name": "E-Commerce Data Warehouse (Olist)",
  "short": "Olist Warehouse",
  "category": "Analytics Engineering",
  "tagline": "Medallion Architecture warehouse integrating 14 data sources with 1.6M records",
  "metric": {
   "value": "90%",
   "label": "query latency reduction"
  },
  "arch": [
   {
    "stage": "Sources",
    "items": [
     "11 CSV",
     "3 REST APIs"
    ]
   },
   {
    "stage": "Bronze",
    "items": [
     "Raw load"
    ]
   },
   {
    "stage": "Silver",
    "items": [
     "Cleaned · normalized"
    ]
   },
   {
    "stage": "Gold",
    "items": [
     "Star schema · 5 dim / 2 fact"
    ]
   },
   {
    "stage": "Serve",
    "items": [
     "Snowflake"
    ]
   }
  ],
  "decision": {
   "chose": "A strict star schema with two distinct grain-specific fact tables (orders vs. items)",
   "over": "A fully normalized snowflake schema or a single denormalized wide table",
   "because": "A snowflake schema would introduce excessive join latency for read-heavy OLAP queries, while combining grains into a single fact table would cause double-counting in aggregations. The star schema traded storage redundancy for a 90% query latency reduction."
  },
  "highlights": [
   "Designed a Medallion-architecture data warehouse (Bronze → Silver → Gold), centralizing 14 sources (11 CSVs, 3 APIs) for revenue analytics on 1.6M+ records with a star schema design of 5 dimensions, 2 facts, and 1 bridge table",
   "Reduced SQL query latency by 90% (5–10s to <1s) through query tuning, refactoring joins, and data normalization for wide tables from 30+ to 13 columns",
   "Migrated the full automated cloud data pipelines from PostgreSQL to Snowflake cloud DWH, leveraged AI-assisted coding tools for rapid development of Python-based data transformations and stored procedures"
  ],
  "tech": [
   "Python",
   "PostgreSQL",
   "Snowflake",
   "Apache Airflow",
   "Docker",
   "marimo"
  ],
  "github": "https://github.com/DiazSk/sql-data-warehouse-project",
  "live": null
 },
 {
  "name": "Real-Time Cryptocurrency Market Analyzer",
  "short": "Crypto Market Analyzer",
  "category": "Systems Engineering",
  "tagline": "Streaming pipeline from Coinbase to a live market analysis site, chaos-tested and self-repairing",
  "metric": {
   "value": "8 of 8",
   "label": "injected failures recovered without help · 0 of 26,063 trades missing after automatic repair"
  },
  "arch": [
   {
    "stage": "Ingest",
    "items": [
     "Coinbase WebSocket · 8 pairs"
    ]
   },
   {
    "stage": "Stream",
    "items": [
     "Kafka · 4 partitions + dead-letter topic"
    ]
   },
   {
    "stage": "Process",
    "items": [
     "Flink · event-time OHLCV",
     "EWMA z-score detector"
    ]
   },
   {
    "stage": "Store",
    "items": [
     "TimescaleDB · rollups",
     "Redis · latest + pub/sub",
     "Apache Iceberg · raw trade archive"
    ]
   },
   {
    "stage": "Serve",
    "items": [
     "FastAPI · REST + WebSocket",
     "Next.js site · three.js, GSAP"
    ]
   },
   {
    "stage": "Analyze",
    "items": [
     "Airflow, hourly · gap repair, candle reconcile, archive",
     "dbt · 15 models",
     "Prometheus + Grafana · alerts"
    ]
   }
  ],
  "decision": {
   "chose": "Effectively-once JDBC sinks with ON CONFLICT, and transactional Kafka only for alerts",
   "over": "Exactly-once delivery everywhere",
   "because": "A trade row and a candle are idempotent by primary key, so insert-or-skip gets the same end state as a transaction at a fraction of the coordination cost. Alerts are the one sink a downstream consumer reads as events rather than state, so those go through a transactional KafkaSink committed on each 30-second checkpoint."
  },
  "highlights": [
   "Ingested 17,969 trades with 0 duplicates and 0 missed, verified by trade-ID gap tracking, and produced 0 bad candles — every candle carrying trade_count > 0 and low ≤ VWAP ≤ high",
   "Injected eight failures against the live feed, including three minutes without Kafka: every one recovered without help and left 0 wrong candles. 26 trades were missed while faults were active and more when Coinbase's own connection dropped; the repair jobs refetched them by trade ID, leaving 0 of 26,063 missing",
   "Measured the API at 1,559 req/s with 50 concurrent clients (p95 61 ms, 0 errors) on one laptop, and delivered 100% of live trades to 400 WebSocket clients, with p95 exchange-to-client lag of 119 to 156 ms at up to 200 clients"
  ],
  "tech": [
   "Python",
   "Apache Kafka",
   "Apache Flink (Java)",
   "TimescaleDB",
   "Redis",
   "Apache Iceberg",
   "dbt",
   "Apache Airflow",
   "FastAPI",
   "Next.js",
   "TypeScript",
   "Prometheus",
   "Grafana",
   "Docker Compose"
  ],
  "github": "https://github.com/DiazSk/Real-Time-Cryptocurrency-Market-Analyzer",
  "live": null
 },
 {
  "name": "Chatflow Messaging System",
  "short": "Chatflow",
  "category": "Backend SWE",
  "tagline": "High-throughput messaging architecture handling 21,091 msg/s with CQRS read/write separation",
  "metric": {
   "value": "21,091",
   "label": "msg/s · 99.98% persisted · 1M messages"
  },
  "arch": [
   {
    "stage": "Ingest",
    "items": [
     "RabbitMQ"
    ]
   },
   {
    "stage": "Buffer",
    "items": [
     "In-memory queue"
    ]
   },
   {
    "stage": "Persist",
    "items": [
     "Worker threads · JDBC batch"
    ]
   },
   {
    "stage": "Store",
    "items": [
     "MySQL"
    ]
   },
   {
    "stage": "Read",
    "items": [
     "L1 local + Redis L2",
     "Stampede guard"
    ]
   }
  ],
  "decision": {
   "chose": "Write-behind persistence with in-memory batching, adaptively sized 500/2K/3K by queue depth",
   "over": "Small fixed batches committed as messages arrive",
   "because": "A batch-size experiment showed per-commit overhead dominating: 100-row batches wrote ~2,000 msg/s and 5,000-row batches ~10,000 msg/s, a 5× gain. Production was capped at 3,000 rows after the OOM killer stopped 5,000-row runs on a t3.small, and write-behind accepted a mitigated crash-loss window in exchange."
  },
  "highlights": [
   "Engineered a write-behind persistence pipeline sustaining throughput of 21,091 msg/s with 99.98% persisted across 1M messages by chaining an in-memory blocking queue to dedicated worker threads with adaptive JDBC batch sizing and multi-value insert rewriting",
   "Optimized read-path latency to 13ms at 1M-row scale against a 100ms SLO target by implementing a two-tier caching hierarchy (local memory and Redis with active invalidation) and a mutex-based stampede guard to strictly cap concurrent database queries",
   "Architected a CQRS-style read/write separation that survived a 60-minute endurance test at full load by partitioning HikariCP into isolated reader and writer pools (a 20-connection read-only reader pool) bound to a circuit breaker, preventing write-side failures from starving read queries"
  ],
  "tech": [
   "Java",
   "RabbitMQ",
   "Redis",
   "MySQL",
   "WebSockets",
   "AWS EC2",
   "JMeter",
   "HikariCP"
  ],
  "github": "https://github.com/DiazSk/chatflow-messaging-system",
  "live": null
 },
 {
  "name": "TripMate",
  "short": "TripMate",
  "category": "Systems Engineering",
  "tagline": "AI trip planner that checks its plan against real forecast, holiday and opening-hours data",
  "metric": {
   "value": "41s",
   "label": "median story latency, from 108s · every model call traced"
  },
  "arch": [
   {
    "stage": "Clients",
    "items": [
     "Next.js web · 3D map",
     "Expo iPhone app"
    ]
   },
   {
    "stage": "API",
    "items": [
     "52 route handlers · REST + SSE"
    ]
   },
   {
    "stage": "Facts",
    "items": [
     "Forecast · holidays · OSM hours",
     "Fail-soft fetchers"
    ]
   },
   {
    "stage": "Model",
    "items": [
     "runClaude() · every call traced",
     "Evidence-id grounding"
    ]
   },
   {
    "stage": "Store",
    "items": [
     "SQLite / Turso · libsql"
    ]
   }
  ],
  "decision": {
   "chose": "Rendering places, months and sources only from the fetched evidence records the model's ids point at",
   "over": "Asking the model in the prompt to cite its sources",
   "because": "A prompt can ask for honesty but cannot enforce it. A model told to cite will still name a plausible restaurant that was never fetched. So the model returns ids, the page draws names from the records those ids resolve to, and a single id the evidence does not hold replaces the whole answer with an honest \"nothing checked\"."
  },
  "highlights": [
   "Routed every model call through one dispatcher that writes a trace row on every outcome (success, timeout, malformed reply) across two transports, the Claude CLI and the Anthropic API, with the same contract for callers",
   "Used those traces to find a background model call the CLI made on 87 of 88 requests, and removed it; a 2,048-token thinking budget then cut median story-script latency from 108s to 41s, with rule-breaks per script measured against the default before shipping",
   "Made the assistant unable to show an invented place: answers render only from evidence records the model's ids resolve to, and one unknown id replaces the answer with \"nothing checked\""
  ],
  "tech": [
   "Next.js 16",
   "React 19",
   "TypeScript",
   "Expo / React Native",
   "SQLite (libsql / Turso)",
   "Claude API",
   "MapLibre GL",
   "CesiumJS",
   "WebGPU",
   "Playwright"
  ],
  "github": "https://github.com/DiazSk/tripmate",
  "live": null
 }
];
