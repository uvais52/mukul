import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { mutateStudioDb } from "@/lib/store";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  const updated = await mutateStudioDb((db) => {
    const before = db.portfolio.length;
    db.portfolio = db.portfolio.filter((f) => f.id !== id);
    return db.portfolio.length === before ? null : db;
  });

  if (!updated) {
    return NextResponse.json({ error: "Film not found." }, { status: 404 });
  }

  return NextResponse.json(updated);
}
