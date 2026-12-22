import crypto from "crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "mukul_admin_session";
const TOKEN_PAYLOAD = "mukul-admin-verified";

function getPasscode(): string {
  return process.env.ADMIN_PASSCODE || "mukul2026";
}

function signToken(secret: string): string {
  return crypto
    .createHmac("sha256", secret)
    .update(TOKEN_PAYLOAD)
    .digest("hex");
}

export function verifyPasscode(input: string): boolean {
  const expected = getPasscode();
  const a = Buffer.from(input);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function createSessionToken(): string {
  return signToken(getPasscode());
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return false;
  const expected = createSessionToken();
  const a = Buffer.from(token);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;
