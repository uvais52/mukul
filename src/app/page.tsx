import HomeClient from "@/components/HomeClient";
import { readStudioDb, toPublicStudioPayload } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readStudioDb();
  return <HomeClient initialData={toPublicStudioPayload(db)} />;
}
