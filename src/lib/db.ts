import { env } from "./env";

export interface Queryable {
  query<T = Record<string, unknown>>(text: string, params?: unknown[]): Promise<{ rows: T[] }>;
}

export interface Db extends Queryable {
  /** Run several statements (no parameters). Used for migrations. */
  exec(sql: string): Promise<void>;
  /** Run fn inside a single transaction; rolls back if it throws. */
  transaction<T>(fn: (tx: Queryable) => Promise<T>): Promise<T>;
  close(): Promise<void>;
}

const SCHEMA = `
CREATE TABLE IF NOT EXISTS bookings (
  id               TEXT PRIMARY KEY,
  clinic_date      TEXT NOT NULL,
  slot_time        TEXT NOT NULL,
  owner_name       TEXT NOT NULL,
  dog_name         TEXT NOT NULL,
  email            TEXT NOT NULL,
  phone            TEXT NOT NULL,
  num_dogs         INTEGER NOT NULL CHECK (num_dogs BETWEEN 1 AND 5),
  notes            TEXT NOT NULL DEFAULT '',
  payment_method   TEXT NOT NULL CHECK (payment_method IN ('venmo', 'paypal')),
  payment_received BOOLEAN NOT NULL DEFAULT FALSE,
  status           TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'cancelled')),
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS bookings_slot_idx ON bookings (clinic_date, slot_time);

CREATE TABLE IF NOT EXISTS audit_log (
  id         BIGSERIAL PRIMARY KEY,
  at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  actor      TEXT NOT NULL,
  action     TEXT NOT NULL,
  booking_id TEXT,
  details    JSONB NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX IF NOT EXISTS audit_log_at_idx ON audit_log (at DESC);

CREATE TABLE IF NOT EXISTS inquiries (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  email       TEXT NOT NULL,
  phone       TEXT NOT NULL DEFAULT '',
  topic       TEXT NOT NULL,
  message     TEXT NOT NULL,
  handled     BOOLEAN NOT NULL DEFAULT FALSE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS inquiries_created_idx ON inquiries (created_at DESC);

CREATE TABLE IF NOT EXISTS rate_events (
  key TEXT NOT NULL,
  at  TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS rate_events_key_idx ON rate_events (key, at);
`;

export async function migrate(db: Db): Promise<void> {
  await db.exec(SCHEMA);
}

let dbPromise: Promise<Db> | undefined;

/** Shared connection for the running server. Creates tables on first use. */
export function getDb(): Promise<Db> {
  dbPromise ??= open()
    .then(async (db) => {
      await migrate(db);
      return db;
    })
    .catch((err) => {
      dbPromise = undefined;
      throw err;
    });
  return dbPromise;
}

async function open(): Promise<Db> {
  const url = env("DATABASE_URL");
  if (url) return openPostgres(url);
  if (env("VERCEL")) {
    throw new Error("DATABASE_URL is not set. Deployed sites need a Postgres database (e.g. Neon).");
  }
  return openPglite(env("PGLITE_DIR") ?? ".data/pglite");
}

/** Real Postgres (Neon on Vercel). */
export async function openPostgres(connectionString: string): Promise<Db> {
  const { default: pg } = await import("pg");
  const pool = new pg.Pool({ connectionString, max: 3 });
  return {
    query: (text, params) => pool.query(text, params as unknown[]) as never,
    exec: async (sql) => {
      await pool.query(sql);
    },
    transaction: async (fn) => {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await fn({ query: (t, p) => client.query(t, p as unknown[]) as never });
        await client.query("COMMIT");
        return result;
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    },
    close: () => pool.end(),
  };
}

/**
 * In-process Postgres for local development, demos and tests. No account needed.
 * Pass "memory://" (or nothing) for a throwaway database.
 */
export async function openPglite(dataDir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  let pg;
  if (dataDir && dataDir !== "memory://") {
    const { mkdirSync } = await import("node:fs");
    mkdirSync(dataDir, { recursive: true });
    pg = new PGlite(dataDir);
  } else {
    pg = new PGlite();
  }
  return {
    query: (text, params) => pg.query(text, params as unknown[]) as never,
    exec: async (sql) => {
      await pg.exec(sql);
    },
    transaction: (fn) => pg.transaction((tx) => fn({ query: (t, p) => tx.query(t, p as unknown[]) as never })),
    close: () => pg.close(),
  };
}
