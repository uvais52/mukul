import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/auth";
import { WEDDING_IMAGES } from "@/lib/constants";
import { mutateStudioDb } from "@/lib/store";
import type { PortfolioFilm } from "@/types/studio";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as Partial<PortfolioFilm>;
  const couple = (body.couple || "").trim();
  const location = (body.location || "").trim();

  if (!couple || !location) {
    return NextResponse.json(
      { error: "Couple name and location are required." },
      { status: 400 }
    );
  }

  const film: PortfolioFilm = {
    id: `film-${Date.now()}`,
    couple,
    location,
    venue: (body.venue || "").trim() || "Private Estate",
    year: (body.year || "").trim() || String(new Date().getFullYear()),
    category: body.category || "Destination",
    duration: (body.duration || "").trim() || "05:30",
    views: "1.2K",
    cover: (body.cover || "").trim() || WEDDING_IMAGES[0],
    videoUrl: (body.videoUrl || "").trim() || undefined,
    description:
      (body.description || "").trim() ||
      "Newly published wedding film by Mukul Gautam.",
    tags:
      Array.isArray(body.tags) && body.tags.length > 0
        ? body.tags
        : ["4K Master", "New Release"],
  };

  const db = await mutateStudioDb((state) => {
    state.portfolio.unshift(film);
    return state;
  });

  return NextResponse.json(db, { status: 201 });
}
