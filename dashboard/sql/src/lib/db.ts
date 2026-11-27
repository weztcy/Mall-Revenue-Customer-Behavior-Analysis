import path from "node:path";
import { DuckDBInstance, type DuckDBValue } from "@duckdb/node-api";

const DB_PATH = path.resolve(
  process.cwd(),
  "../../dataset/shopping_analytics.duckdb"
);

let instancePromise: Promise<DuckDBInstance> | null = null;

async function getInstance(): Promise<DuckDBInstance> {
  if (!instancePromise) {
    instancePromise = DuckDBInstance.create(DB_PATH, {
      access_mode: "READ_ONLY",
    });
  }
  return instancePromise;
}

export async function queryRows<T = Record<string, unknown>>(
  sql: string,
  params: DuckDBValue[] = []
): Promise<T[]> {
  const inst = await getInstance();
  const conn = await inst.connect();
  try {
    const reader = await conn.runAndReadAll(sql, params);
    return reader.getRowObjectsJson() as unknown as T[];
  } finally {
    conn.closeSync();
  }
}
