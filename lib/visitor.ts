import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { getSavedIds } from "@/db/shortlist";

// The ID is the only thing protecting a visitor's shortlist, so it must stay
// random and out of reach of page scripts.
const COOKIE = "visitor";
const MAX_AGE = 400 * 24 * 60 * 60; // Seconds. The longest that Chrome allows.
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function getVisitorId(): Promise<string | null> {
  const value = (await cookies()).get(COOKIE)?.value;
  return value && UUID.test(value) ? value : null;
}

/** Creates the ID or renews its cookie. Call only from a server action. */
export async function keepVisitorId(): Promise<string> {
  const id = (await getVisitorId()) ?? randomUUID();
  (await cookies()).set(COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: MAX_AGE,
  });
  return id;
}

export async function getVisitorSavedIds(): Promise<string[]> {
  const id = await getVisitorId();
  return id ? getSavedIds(id) : [];
}
