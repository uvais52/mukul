import { NextResponse } from "next/server";
import { readStudioDb, toPublicStudioPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readStudioDb();
  return NextResponse.json(toPublicStudioPayload(db));
}
