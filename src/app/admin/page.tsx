import type { Metadata } from "next";
import AdminClient from "@/components/AdminClient";
import { isAdminAuthenticated } from "@/lib/auth";
import { readStudioDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Studio Admin — Mukul Gautam | Wedding Cinematographer",
  description:
    "Manage broker call inquiries, blocked shoot dates, and Mukul Gautam's wedding films.",
};

export default async function AdminPage() {
  const authenticated = await isAdminAuthenticated();
  const initialData = authenticated ? await readStudioDb() : null;

  return (
    <AdminClient initialAuth={authenticated} initialData={initialData} />
  );
}
