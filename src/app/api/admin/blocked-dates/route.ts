import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { mutateStudioDb } from "@/lib/store";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as { date?: string };
  const date = (body.date || "").trim();

  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return NextResponse.json(
      { error: "Valid YYYY-MM-DD date is required." },
      { status: 400 }
    );
  }

  const db = await mutateStudioDb((state) => {
    if (state.blockedDates.includes(date)) {
      state.blockedDates = state.blockedDates.filter((d) => d !== date);
    } else {
      state.blockedDates = [...state.blockedDates, date].sort();
    }
    return state;
  });

  return NextResponse.json(db);
}
