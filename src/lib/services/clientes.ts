import "server-only";

import { prisma } from "../db";
import { normalizeText, onlyDigits } from "../utils";

export async function crearCliente(input: {
  nombre: string;
  telefono?: string | null;
  notas?: string | null;
  importacionId?: string | null;
}): Promise<{ id: string; nombre: string }> {
  const nombre = input.nombre.trim();
  const telefono = input.telefono?.trim() || null;
  const telefonoDigitos = telefono ? onlyDigits(telefono) : "";
  const cliente = await prisma.cliente.create({
    data: {
      nombre,
      nombreBusqueda: normalizeText(nombre),
      telefono,
      telefonoBusqueda: telefonoDigitos || null,
      notas: input.notas?.trim() || null,
      importacionId: input.importacionId ?? null,
    },
    select: { id: true, nombre: true },
  });
  return cliente;
}

export async function encontrarOCrearCliente(input: {
  nombre: string;
  telefono?: string | null;
  notas?: string | null;
  importacionId?: string | null;
}): Promise<{ id: string; nombre: string }> {
  const nombre = input.nombre.trim();
  const telefono = input.telefono?.trim() || null;
  const telefonoDigitos = telefono ? onlyDigits(telefono) : "";
  const nombreBusqueda = normalizeText(nombre);

  const existente = telefonoDigitos
    ? await prisma.cliente.findFirst({
        where: { telefonoBusqueda: telefonoDigitos },
        select: { id: true, nombre: true },
      })
    : await prisma.cliente.findFirst({
        where: { nombreBusqueda },
        select: { id: true, nombre: true },
      });

  if (existente) return existente;
  return crearCliente({ nombre, telefono, notas: input.notas, importacionId: input.importacionId });
}
