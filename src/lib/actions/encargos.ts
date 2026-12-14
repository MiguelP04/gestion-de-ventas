"use server";

import { redirect } from "next/navigation";
import { EstadoEncargo } from "@prisma/client";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { parseDateInput } from "@/lib/dates";
import { esEstadoEncargo } from "@/lib/queries";

export type EncargoFormState = { error?: string };

const encargoSchema = z.object({
  clienteId: z.string().trim().min(1, "Selecciona una clienta."),
  descripcion: z
    .string()
    .trim()
    .min(1, "Escribe qué pidió la clienta.")
    .max(300, "La descripción es demasiado larga."),
  cantidad: z.coerce
    .number()
    .int("La cantidad debe ser un número entero.")
    .min(1, "La cantidad debe ser al menos 1.")
    .max(999, "La cantidad es demasiado alta."),
  nota: z.string().trim().max(300, "La nota es demasiado larga.").optional(),
  fecha: z.string().trim().min(1, "La fecha es obligatoria."),
});

function parseEncargoForm(formData: FormData) {
  return encargoSchema.safeParse({
    clienteId: formData.get("clienteId"),
    descripcion: formData.get("descripcion"),
    cantidad: formData.get("cantidad") || 1,
    nota: formData.get("nota") || undefined,
    fecha: formData.get("fecha"),
  });
}

function primerError(parsed: ReturnType<typeof parseEncargoForm>): string {
  if (parsed.success) return "";
  return parsed.error.issues[0]?.message ?? "Datos inválidos.";
}

async function validarCliente(clienteId: string): Promise<boolean> {
  const cliente = await prisma.cliente.findUnique({
    where: { id: clienteId },
    select: { id: true },
  });
  return Boolean(cliente);
}

export async function crearEncargoAction(
  _prev: EncargoFormState,
  formData: FormData,
): Promise<EncargoFormState> {
  await requireSession();

  const parsed = parseEncargoForm(formData);
  if (!parsed.success) return { error: primerError(parsed) };

  const fecha = parseDateInput(parsed.data.fecha);
  if (!fecha) return { error: "La fecha no es válida." };

  if (!(await validarCliente(parsed.data.clienteId))) {
    return { error: "La clienta seleccionada no existe." };
  }

  const encargo = await prisma.encargo.create({
    data: {
      clienteId: parsed.data.clienteId,
      descripcion: parsed.data.descripcion,
      cantidad: parsed.data.cantidad,
      nota: parsed.data.nota?.trim() || null,
      fecha,
    },
    select: { id: true },
  });

  redirect(`/encargos/${encargo.id}?ok=creado`);
}

export async function actualizarEncargoAction(
  _prev: EncargoFormState,
  formData: FormData,
): Promise<EncargoFormState> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Falta el encargo." };

  const parsed = parseEncargoForm(formData);
  if (!parsed.success) return { error: primerError(parsed) };

  const fecha = parseDateInput(parsed.data.fecha);
  if (!fecha) return { error: "La fecha no es válida." };

  const existente = await prisma.encargo.findUnique({ where: { id }, select: { id: true } });
  if (!existente) return { error: "El encargo no existe." };

  if (!(await validarCliente(parsed.data.clienteId))) {
    return { error: "La clienta seleccionada no existe." };
  }

  await prisma.encargo.update({
    where: { id },
    data: {
      clienteId: parsed.data.clienteId,
      descripcion: parsed.data.descripcion,
      cantidad: parsed.data.cantidad,
      nota: parsed.data.nota?.trim() || null,
      fecha,
    },
  });

  redirect(`/encargos/${id}?ok=actualizado`);
}

export async function cambiarEstadoEncargoAction(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  const estadoRaw = String(formData.get("estado") ?? "");

  if (!id || !esEstadoEncargo(estadoRaw)) redirect("/encargos");

  const encargo = await prisma.encargo.findUnique({
    where: { id },
    select: { id: true, ventaId: true },
  });

  if (!encargo) redirect("/encargos");

  if (encargo.ventaId && estadoRaw !== EstadoEncargo.ENTREGADO) {
    redirect(`/encargos/${id}?error=con-venta`);
  }

  await prisma.encargo.update({
    where: { id },
    data: { estado: estadoRaw },
  });

  redirect(`/encargos/${id}?ok=${estadoRaw.toLowerCase()}`);
}

export async function eliminarEncargoAction(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/encargos");

  const encargo = await prisma.encargo.findUnique({ where: { id }, select: { id: true } });
  if (!encargo) redirect("/encargos");

  await prisma.encargo.delete({ where: { id } });
  redirect("/encargos?ok=eliminado");
}
