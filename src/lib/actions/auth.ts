"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  clearSessionCookie,
  createSessionCookie,
  getClientIpHash,
  requireSession,
} from "@/lib/auth";

export type LoginState = { error?: string };
export type PinState = { error?: string; ok?: string };

const PIN_RE = /^\d{4}$/;
const MAX_INTENTOS = 5;
const VENTANA_MINUTOS = 15;

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const pin = String(formData.get("pin") ?? "").trim();

  if (!PIN_RE.test(pin)) {
    return { error: "Escribe un PIN de 4 dígitos." };
  }

  const ipHash = await getClientIpHash();
  const ahora = new Date();
  const ventana = new Date(ahora.getTime() - VENTANA_MINUTOS * 60 * 1000);

  await prisma.intentoLogin.deleteMany({
    where: { creadoEn: { lt: new Date(ahora.getTime() - 24 * 60 * 60 * 1000) } },
  });

  const fallidos = await prisma.intentoLogin.count({
    where: { ipHash, exitoso: false, creadoEn: { gte: ventana } },
  });

  if (fallidos >= MAX_INTENTOS) {
    return {
      error: `Demasiados intentos fallidos. Espera ${VENTANA_MINUTOS} minutos e intenta de nuevo.`,
    };
  }

  const config = await prisma.configuracion.findUnique({ where: { id: "singleton" } });
  if (!config) {
    return {
      error: "La app todavía no está configurada. Ejecuta `npm run db:seed` para crear el PIN inicial.",
    };
  }

  const valido = await bcrypt.compare(pin, config.pinHash);
  if (!valido) {
    await prisma.intentoLogin.create({ data: { ipHash, exitoso: false } });
    return { error: "PIN incorrecto. Intenta de nuevo." };
  }

  await prisma.intentoLogin.deleteMany({ where: { ipHash, exitoso: false } });
  await createSessionCookie(config.sessionVersion);
  redirect("/inicio");
}

export async function logoutAction(): Promise<void> {
  await clearSessionCookie();
  redirect("/login");
}

export async function cambiarPinAction(_prev: PinState, formData: FormData): Promise<PinState> {
  await requireSession();

  const actual = String(formData.get("pinActual") ?? "").trim();
  const nuevo = String(formData.get("pinNuevo") ?? "").trim();
  const confirmar = String(formData.get("pinConfirmar") ?? "").trim();

  if (!PIN_RE.test(actual) || !PIN_RE.test(nuevo) || !PIN_RE.test(confirmar)) {
    return { error: "Todos los PIN deben tener exactamente 4 dígitos." };
  }

  if (nuevo !== confirmar) {
    return { error: "El PIN nuevo y la confirmación no coinciden." };
  }

  if (nuevo === actual) {
    return { error: "El PIN nuevo debe ser diferente al actual." };
  }

  const config = await prisma.configuracion.findUnique({ where: { id: "singleton" } });
  if (!config) {
    return { error: "No se encontró la configuración de la app." };
  }

  const valido = await bcrypt.compare(actual, config.pinHash);
  if (!valido) {
    return { error: "El PIN actual no es correcto." };
  }

  const pinHash = await bcrypt.hash(nuevo, 10);
  const actualizada = await prisma.configuracion.update({
    where: { id: "singleton" },
    data: {
      pinHash,
      sessionVersion: { increment: 1 },
    },
    select: { sessionVersion: true },
  });

  await createSessionCookie(actualizada.sessionVersion);
  redirect("/ajustes?ok=pin");
}
