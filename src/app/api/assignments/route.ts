import { NextRequest, NextResponse } from "next/server";
import { ensureAssignmentsTable, getSql } from "@/lib/db";

function safeErrorDetail(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  // Never expose credentials if a URL somehow appears in an error message
  return msg.replace(/postgres(?:ql)?:\/\/[^\s]+/gi, "[DATABASE_URL]");
}

export async function GET() {
  try {
    await ensureAssignmentsTable();
    const sql = getSql();

    const rows = await sql`
      SELECT group_code, driver_name, accepted_at
      FROM transport_assignments
    `;

    const assignments: Record<
      string,
      { driverName: string; acceptedAt: string }
    > = {};
    for (const row of rows) {
      assignments[String(row.group_code)] = {
        driverName: String(row.driver_name),
        acceptedAt: new Date(String(row.accepted_at)).toISOString(),
      };
    }

    return NextResponse.json(
      { assignments },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    console.error("GET /api/assignments error:", err);
    return NextResponse.json(
      {
        error: "No se pudieron cargar las asignaciones de choferes",
        detail: safeErrorDetail(err),
      },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const groupCode = String(body.groupCode || "").trim();
    const boardKey = String(body.boardKey || "default").trim();
    const driverName = String(body.driverName || "").trim();

    if (!groupCode || !driverName) {
      return NextResponse.json(
        { error: "groupCode y driverName son obligatorios" },
        { status: 400 }
      );
    }

    await ensureAssignmentsTable();
    const sql = getSql();

    const rows = await sql`
      INSERT INTO transport_assignments (group_code, board_key, driver_name, accepted_at, updated_at)
      VALUES (${groupCode}, ${boardKey}, ${driverName}, NOW(), NOW())
      ON CONFLICT (group_code)
      DO UPDATE SET
        board_key = EXCLUDED.board_key,
        driver_name = EXCLUDED.driver_name,
        accepted_at = NOW(),
        updated_at = NOW()
      RETURNING group_code, driver_name, accepted_at;
    `;

    const saved = rows[0];
    return NextResponse.json({
      assignment: {
        groupCode: String(saved.group_code),
        driverName: String(saved.driver_name),
        acceptedAt: new Date(String(saved.accepted_at)).toISOString(),
      },
    });
  } catch (err) {
    console.error("POST /api/assignments error:", err);
    return NextResponse.json(
      {
        error: "No se pudo guardar el chofer en la base de datos",
        detail: safeErrorDetail(err),
      },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const groupCode = String(
      body.groupCode || req.nextUrl.searchParams.get("groupCode") || ""
    ).trim();

    if (!groupCode) {
      return NextResponse.json(
        { error: "groupCode es obligatorio" },
        { status: 400 }
      );
    }

    await ensureAssignmentsTable();
    const sql = getSql();

    await sql`
      DELETE FROM transport_assignments
      WHERE group_code = ${groupCode};
    `;

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/assignments error:", err);
    return NextResponse.json(
      {
        error: "No se pudo quitar la asignación en la base de datos",
        detail: safeErrorDetail(err),
      },
      { status: 500 }
    );
  }
}
