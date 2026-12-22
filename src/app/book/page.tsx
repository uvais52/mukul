import type { Metadata } from "next";
import BookPortalClient from "@/components/BookPortalClient";
import { readStudioDb, toPublicStudioPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Book Mukul Gautam — Wedding Cinematographer Portal",
  description:
    "Check Mukul Gautam's live wedding shoot availability, submit your pre-booking brief, and hold a date pending a confirmation call.",
};

export default async function BookPage() {
  const db = await readStudioDb();
  return <BookPortalClient initialData={toPublicStudioPayload(db)} />;
}
