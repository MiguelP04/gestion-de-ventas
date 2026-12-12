import "server-only";

import { createHash } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "./db";

const COOKIE_NAME = "gv_session";
const SESSION_DAYS = 365;
const DEV_SECRET = "dev-secret-solo-para-desarrollo-cambiar-en-produccion";

function getSecret(): Uint8Array {
  const value = process.env.AUTH_SECRET;
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error("Falta configurar AUTH_SECRET en las variables de entorno.");
  }
  return new TextEncoder().encode(value || DEV_SECRET);
}

export type SessionPayload = {
  version: number;
};

export async function createSessionCookie(version: number): Promise<void> {
  const token = await new SignJWT({ v: version })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DAYS}d`)
    .sign(getSecret());

  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * SESSION_DAYS,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, getSecret());
    const version = typeof payload.v === "number" ? payload.v : 0;
    return { version };
  } catch {
    return null;
  }
}

export async function getValidSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;

  const config = await prisma.configuracion.findUnique({
    where: { id: "singleton" },
    select: { sessionVersion: true },
  });

  if (!config || config.sessionVersion !== session.version) return null;
  return session;
}

export async function requireSession(): Promise<SessionPayload> {
  const session = await getValidSession();
  if (!session) redirect("/login");
  return session;
}

export async function getClientIpHash(): Promise<string> {
  const headerStore = await headers();
  const forwarded = headerStore.get("x-forwarded-for");
  const ip =
    forwarded?.split(",")[0]?.trim() ||
    headerStore.get("x-real-ip") ||
    headerStore.get("cf-connecting-ip") ||
    "desconocida";

  return createHash("sha256").update(ip).digest("hex");
}
