"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { parseDateInput } from "@/lib/dates";
import { agruparYValidar } from "@/lib/import/process";
import type { FilaImportada } from "@/lib/import/types";
import { normalizeText, onlyDigits } from "@/lib/utils";

export type ImportarState = {
  error?: string;
  ok?: boolean;
  importacionId?: string;
  resumen?: {
    clientes: number;
    ventas: number;
    abonos: number;
    saldoCentavos: number;
  };
};

const filaSchema = z.object({
  cliente: z.string().min(1),
  telefono: z.string().nullish(),
  tipo: z.enum(["articulo", "abono"]),
  concepto: z.string().nullish(),
  montoCentavos: z.number().int().positive(),
  fecha: z.string().nullish(),
  nota: z.string().nullish(),
});

const payloadSchema = z.object({
  archivo: z.string().trim().min(1).max(200),
  fechaCorte: z.string().trim().min(1),
  filas: z.array(filaSchema).min(1).max(5000),
});

export async function confirmarImportacionAction(input: unknown): Promise<ImportarState> {
  await requireSession();

  const parsed = payloadSchema.safeParse(input);
  if (!parsed.success) {
    return { error: "Los datos de la importación no son válidos." };
  }

  const fechaCorte = parseDateInput(parsed.data.fechaCorte);
  if (!fechaCorte) {
    return { error: "La fecha de corte no es válida." };
  }

  const filas: FilaImportada[] = parsed.data.filas.map((fila) => ({
    cliente: fila.cliente.trim(),
    telefono: fila.telefono?.trim() || null,
    tipo: fila.tipo,
    concepto: fila.concepto?.trim() || null,
    montoCentavos: fila.montoCentavos,
    fecha: fila.fecha?.trim() || null,
    nota: fila.nota?.trim() || null,
  }));

  const resultado = agruparYValidar(filas, parsed.data.fechaCorte);
  if (resultado.errores.length > 0) {
    return { error: resultado.errores.slice(0, 5).join(" ") };
  }

  const importacion = await prisma.$transaction(
    async (tx) => {
      const registro = await tx.importacion.create({
        data: {
          archivo: parsed.data.archivo,
          fechaCorte,
          totalClientes: resultado.grupos.length,
          totalVentas: resultado.grupos.reduce((sum, grupo) => sum + grupo.articulos.length, 0),
          totalAbonos: resultado.grupos.reduce((sum, grupo) => sum + grupo.abonos.length, 0),
          totalVentasCentavos: resultado.totalArticulosCentavos,
          totalAbonosCentavos: resultado.totalAbonosCentavos,
        },
      });

      const ventasData: Array<{
        clienteId: string;
        fecha: Date;
        descripcion: string;
        montoCentavos: number;
        importacionId: string;
      }> = [];
      const abonosData: Array<{
        clienteId: string;
        fecha: Date;
        montoCentavos: number;
        nota: string | null;
        importacionId: string;
      }> = [];

      for (const grupo of resultado.grupos) {
        const telefono = grupo.telefono?.trim() || null;
        const telefonoDigitos = telefono ? onlyDigits(telefono) : "";
        const nombreBusqueda = normalizeText(grupo.nombre);

        let cliente: { id: string } | null = null;
        if (telefonoDigitos) {
          cliente = await tx.cliente.findFirst({
            where: { telefonoBusqueda: telefonoDigitos },
            select: { id: true },
          });
        }
        if (!cliente) {
          cliente = await tx.cliente.findFirst({
            where: { nombreBusqueda },
            select: { id: true },
          });
        }
        if (!cliente) {
          cliente = await tx.cliente.create({
            data: {
              nombre: grupo.nombre,
              nombreBusqueda,
              telefono,
              telefonoBusqueda: telefonoDigitos || null,
              importacionId: registro.id,
            },
            select: { id: true },
          });
        }

        for (const articulo of grupo.articulos) {
          ventasData.push({
            clienteId: cliente.id,
            fecha: parseDateInput(articulo.fecha ?? parsed.data.fechaCorte) ?? fechaCorte,
            descripcion: articulo.concepto ?? "Artículo",
            montoCentavos: articulo.montoCentavos,
            importacionId: registro.id,
          });
        }

        for (const abono of grupo.abonos) {
          abonosData.push({
            clienteId: cliente.id,
            fecha: parseDateInput(abono.fecha ?? parsed.data.fechaCorte) ?? fechaCorte,
            montoCentavos: abono.montoCentavos,
            nota: abono.nota || "Abono importado",
            importacionId: registro.id,
          });
        }
      }

      if (ventasData.length > 0) {
        await tx.venta.createMany({ data: ventasData });
      }
      if (abonosData.length > 0) {
        await tx.abono.createMany({ data: abonosData });
      }

      return registro;
    },
    { timeout: 30000, maxWait: 5000 },
  );

  return {
    ok: true,
    importacionId: importacion.id,
    resumen: {
      clientes: resultado.grupos.length,
      ventas: resultado.grupos.reduce((sum, grupo) => sum + grupo.articulos.length, 0),
      abonos: resultado.grupos.reduce((sum, grupo) => sum + grupo.abonos.length, 0),
      saldoCentavos: resultado.saldoCentavos,
    },
  };
}

export async function deshacerImportacionAction(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  if (!id) redirect("/importar");

  const importacion = await prisma.importacion.findUnique({ where: { id } });
  if (!importacion || importacion.anuladaEn) {
    redirect("/importar?error=no-existe");
  }

  await prisma.$transaction(
    async (tx) => {
      await tx.venta.deleteMany({ where: { importacionId: id } });
      await tx.abono.deleteMany({ where: { importacionId: id } });
      await tx.cliente.deleteMany({
        where: {
          importacionId: id,
          ventas: { none: {} },
          abonos: { none: {} },
        },
      });
      await tx.importacion.update({
        where: { id },
        data: { anuladaEn: new Date() },
      });
    },
    { timeout: 30000, maxWait: 5000 },
  );

  redirect("/importar?ok=deshecha");
}
