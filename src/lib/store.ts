import { promises as fs } from "fs";
import path from "path";
import { createSeedData } from "@/lib/constants";
import type {
  DateStatus,
  PublicStudioPayload,
  StudioDatabase,
} from "@/types/studio";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "studio-db.json");

let writeLock: Promise<void> = Promise.resolve();

async function ensureDbFile(): Promise<StudioDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    const parsed = JSON.parse(raw) as StudioDatabase;
    return {
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : [],
      blockedDates: Array.isArray(parsed.blockedDates) ? parsed.blockedDates : [],
      portfolio: Array.isArray(parsed.portfolio) ? parsed.portfolio : [],
    };
  } catch {
    const seed = createSeedData();
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
    return seed;
  }
}

export async function readStudioDb(): Promise<StudioDatabase> {
  return ensureDbFile();
}

export async function mutateStudioDb<T>(
  mutator: (db: StudioDatabase) => T | Promise<T>
): Promise<T> {
  let result!: T;
  const next = writeLock.then(async () => {
    const db = await ensureDbFile();
    result = await mutator(db);
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), "utf-8");
  });
  writeLock = next.catch(() => {});
  await next;
  return result;
}

export function buildDateStatuses(db: StudioDatabase): Record<string, DateStatus> {
  const map: Record<string, DateStatus> = {};
  for (const d of db.blockedDates) {
    map[d] = "BLOCKED";
  }
  for (const b of db.bookings) {
    if (b.status === "CONFIRMED") {
      map[b.date] = "CONFIRMED";
    } else if (b.status === "PENDING_CALL" && map[b.date] !== "CONFIRMED" && map[b.date] !== "BLOCKED") {
      map[b.date] = "PENDING_CALL";
    }
  }
  return map;
}

export function toPublicStudioPayload(db: StudioDatabase): PublicStudioPayload {
  return {
    portfolio: db.portfolio,
    dateStatuses: buildDateStatuses(db),
  };
}
