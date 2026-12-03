import { neon } from "@neondatabase/serverless";

function getDatabaseUrl(): string {
  const raw =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NEON_DATABASE_URL ||
    "";

  const cleaned = raw.trim().replace(/^["']|["']$/g, "");
  if (!cleaned) {
    throw new Error(
      "DATABASE_URL no está configurada en las variables de entorno del servidor"
    );
  }
  return cleaned;
}

function getSql() {
  return neon(getDatabaseUrl());
}

let tableReadyPromise: Promise<void> | null = null;

export async function ensureAssignmentsTable() {
  if (!tableReadyPromise) {
    const sql = getSql();
    tableReadyPromise = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS transport_assignments (
          group_code TEXT PRIMARY KEY,
          board_key TEXT NOT NULL,
          driver_name TEXT NOT NULL,
          accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        );
      `;
    })().catch((err) => {
      tableReadyPromise = null;
      throw err;
    });
  }
  return tableReadyPromise;
}

export { getSql };
