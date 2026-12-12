"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { crearCliente } from "@/lib/services/clientes";
import { normalizeText, onlyDigits } from "@/lib/utils";

export type ClienteFormState = { error?: string };

const clienteSchema = z.object({
  nombre: z.string().trim().min(1, "Escribe el nombre.").max(120),
  telefono: z.string().trim().max(30).optional(),
  notas: z.string().trim().max(500).optional(),
});

export async function crearClienteAction(
  _prev: ClienteFormState,
  formData: FormData,
): Promise<ClienteFormState> {
  await requireSession();

  const parsed = clienteSchema.safeParse({
    nombre: formData.get("nombre"),
    telefono: formData.get("telefono") || undefined,
    notas: formData.get("notas") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const cliente = await crearCliente(parsed.data);
  redirect(`/clientes/${cliente.id}?ok=cliente`);
}

export async function actualizarClienteAction(
  _prev: ClienteFormState,
  formData: FormData,
): Promise<ClienteFormState> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Falta la clienta." };

  const parsed = clienteSchema.safeParse({
    nombre: formData.get("nombre"),
    telefono: formData.get("telefono") || undefined,
    notas: formData.get("notas") || undefined,
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Datos inválidos." };
  }

  const telefono = parsed.data.telefono?.trim() || null;
  await prisma.cliente.update({
    where: { id },
    data: {
      nombre: parsed.data.nombre,
      nombreBusqueda: normalizeText(parsed.data.nombre),
      telefono,
      telefonoBusqueda: telefono ? onlyDigits(telefono) : null,
      notas: parsed.data.notas?.trim() || null,
    },
  });

  redirect(`/clientes/${id}?ok=editada`);
}

export async function eliminarClienteAction(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/clientes");

  const movimientos = await prisma.cliente.findUnique({
    where: { id },
    select: { _count: { select: { ventas: true, abonos: true } } },
  });

  if (!movimientos) redirect("/clientes");

  if (movimientos._count.ventas > 0 || movimientos._count.abonos > 0) {
    redirect(`/clientes/${id}?error=con-movimientos`);
  }

  await prisma.cliente.delete({ where: { id } });
  redirect("/clientes?ok=eliminada");
}
