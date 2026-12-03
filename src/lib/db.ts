import { neon } from "@neondatabase/serverless";

function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error("DATABASE_URL is not configured");
  }
  return neon(url);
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
      await sql`
        ALTER TABLE transport_assignments
        ADD COLUMN IF NOT EXISTS group_code TEXT;
      `;
      await sql`
        CREATE UNIQUE INDEX IF NOT EXISTS transport_assignments_group_code_uidx
        ON transport_assignments (group_code);
      `;
    })().catch((err) => {
      // Reset cached promise on failure so subsequent requests can retry
      tableReadyPromise = null;
      throw err;
    });
  }
  return tableReadyPromise;
}

export { getSql };
