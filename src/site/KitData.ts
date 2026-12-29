/* The kit at the end of Work. The locked stack (2026-11-26): 18 data-engineering tools + 5 software & AI tools (MCP and GitHub Actions joined 2026-12-25; Debezium and Cassandra took RabbitMQ's and MySQL's places 2026-12-26, when Chatflow was rebuilt), each joined to the builds
   that used it. Every decision, reason and number below is quoted from the project data (W1Data); nothing estimated. */
export type Group = "de" | "swe";
/* each logo in its original colours: Devicon where it has the mark, gilbarbara/logos (pinned commit) where it doesn't */
export type Tool = { name: string; group: Group; used: string[]; logos: string[]; sym: string };
const DI = "https://cdn.jsdelivr.net/npm/devicon@2.16.0/icons/";
const GB = "https://cdn.jsdelivr.net/gh/gilbarbara/logos@875d71c5a8e4aa90a33f8b3ea15b8945de9cc183/logos/";
const di = (n: string, v = "original") => `${DI}${n}/${n}-${v}.svg`;
const gb = (n: string) => `${GB}${n}.svg`;
const t = (name: string, group: Group, used: string[], sym: string, ...logos: string[]): Tool => ({ name, group, used, sym, logos });

export const BUILDS: Record<string, string> = {
  PNW: "PNWER Critical Minerals Supply Chain Dashboard", MED: "Medicare Reimbursement Gap Analyzer", TRU: "truthtable: Testing AI Data Agents", NYC: "NYC Taxi Data Lakehouse", FUN: "E-commerce Funnel Lakehouse",
  OLI: "E-Commerce Data Warehouse (Olist)", CRY: "Real-Time Cryptocurrency Market Analyzer", CHA: "Chatflow Messaging System", TRI: "TripMate",
};
export const SHORT: Record<string, string> = { PNW: "PNWER", MED: "Medicare", TRU: "Truthtable", NYC: "NYC Taxi", FUN: "Funnel", OLI: "Olist", CRY: "Crypto", CHA: "Chatflow", TRI: "TripMate" };

export const TOOLS: Tool[] = [
  t("Python", "de", ["PNW", "MED", "TRU", "FUN", "OLI", "CRY"], "Py", di("python")),
  t("Java", "de", ["CRY", "CHA"], "Ja", di("java")),
  t("SQL", "de", ["MED", "TRU", "FUN", "CRY"], "SQL"),
  t("Spark", "de", ["MED", "NYC", "FUN"], "Sp", di("apachespark")),
  t("Databricks + Delta Lake", "de", ["MED", "FUN"], "Db", gb("databricks-icon")),
  t("Kafka", "de", ["CRY", "CHA"], "Kf", di("apachekafka")),
  t("Flink", "de", ["CRY"], "Fl", gb("apache-flink-icon")),
  t("Debezium", "de", ["CHA"], "Dbz"),
  t("Airflow", "de", ["NYC", "OLI", "CRY"], "Af", di("apacheairflow")),
  t("dbt", "de", ["TRU", "NYC", "FUN", "CRY"], "dbt", gb("dbt-icon")),
  t("Snowflake", "de", ["OLI"], "Sf", gb("snowflake-icon")),
  t("PostgreSQL", "de", ["OLI", "CRY"], "Pg", di("postgresql")),
  t("Cassandra", "de", ["CHA"], "Cs", di("cassandra")),
  t("DuckDB", "de", ["MED", "TRU", "NYC"], "Dk", gb("duckdb-icon")),
  t("AWS · Azure", "de", ["MED", "NYC", "CHA"], "☁", di("amazonwebservices", "original-wordmark"), di("azure")),
  t("Docker", "de", ["NYC", "OLI", "CRY", "CHA"], "Dc", di("docker")),
  t("Terraform", "de", ["MED", "NYC", "CHA"], "Tf", di("terraform")),
  t("GitHub Actions", "de", ["PNW", "MED", "TRU", "FUN", "CRY", "CHA"], "CI", di("githubactions")),
  t("TypeScript", "swe", ["CRY", "TRI"], "TS", di("typescript")),
  t("Next.js", "swe", ["CRY", "TRI"], "Nx", di("nextjs")),
  t("Claude API", "swe", ["TRI"], "AI", gb("claude-icon")),
  t("MCP", "swe", ["TRU"], "MCP", gb("model-context-protocol-icon")),
  t("WebSockets", "swe", ["CRY", "CHA"], "WS", gb("websocket")),
];
export const tool = (n: string) => TOOLS.find(x => x.name === n)!;

/* the 23 tools grouped by system layer, never alphabetically (each tool sits in exactly one layer) */
export const LAYERS: { k: string; name: string; tools: string[] }[] = [
  { k: "lang", name: "Languages", tools: ["Python", "Java", "SQL", "TypeScript"] },
  { k: "stream", name: "Streaming & messaging", tools: ["Kafka", "Flink", "Debezium", "WebSockets"] },
  { k: "compute", name: "Compute & orchestration", tools: ["Spark", "Databricks + Delta Lake", "dbt", "Airflow"] },
  { k: "store", name: "Storage & warehouse", tools: ["Snowflake", "PostgreSQL", "DuckDB", "Cassandra"] },
  { k: "ship", name: "CI/CD & infra", tools: ["GitHub Actions", "Docker", "Terraform", "AWS · Azure"] },
  { k: "apps", name: "Apps & AI", tools: ["Next.js", "Claude API", "MCP"] },
];
export const KEYS = Object.keys(SHORT);
export const pad2 = (n: number) => String(n).padStart(2, "0");
export const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? "" : "s"}`;
