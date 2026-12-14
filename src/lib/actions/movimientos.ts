"use server";

import { redirect } from "next/navigation";
import { EstadoEncargo } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireSession } from "@/lib/auth";
import { parseDateInput, todayDateOnly } from "@/lib/dates";
import { parseMoneyToCents } from "@/lib/money";
import { encontrarOCrearCliente } from "@/lib/services/clientes";
import { getClienteSaldoCentavos } from "@/lib/queries";
import { METODOS_PAGO } from "@/lib/constants";

export type MovimientoFormState = { error?: string };

function parseMetodo(value: FormDataEntryValue | null): string | null {
  const metodo = String(value ?? "").trim();
  if (!metodo) return null;
  return (METODOS_PAGO as readonly string[]).includes(metodo) ? metodo : "Otro";
}

export async function crearVentaAction(
  _prev: MovimientoFormState,
  formData: FormData,
): Promise<MovimientoFormState> {
  await requireSession();

  const clienteId = String(formData.get("clienteId") ?? "").trim();
  const nuevoClienteNombre = String(formData.get("nuevoClienteNombre") ?? "").trim();
  const nuevoClienteTelefono = String(formData.get("nuevoClienteTelefono") ?? "").trim();
  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const montoRaw = String(formData.get("monto") ?? "").trim();
  const fechaRaw = String(formData.get("fecha") ?? "").trim();
  const abonoRaw = String(formData.get("abonoInicial") ?? "").trim();
  const metodo = parseMetodo(formData.get("metodo"));
  const encargoId = String(formData.get("encargoId") ?? "").trim();

  if (!descripcion) return { error: "Escribe qué se llevó la clienta." };
  if (descripcion.length > 300) return { error: "La descripción es demasiado larga." };

  const montoCentavos = parseMoneyToCents(montoRaw);
  if (montoCentavos === null || montoCentavos <= 0) {
    return { error: "Escribe un monto válido mayor que cero." };
  }

  const fecha = fechaRaw ? parseDateInput(fechaRaw) : todayDateOnly();
  if (!fecha) return { error: "La fecha no es válida." };

  const abonoCentavos = abonoRaw ? parseMoneyToCents(abonoRaw) : 0;
  if (abonoCentavos === null) return { error: "El abono inicial no es válido." };
  if (abonoCentavos < 0) return { error: "El abono inicial no puede ser negativo." };
  if (abonoCentavos > montoCentavos) {
    return { error: "El abono inicial no puede ser mayor que el total." };
  }

  let cliente: { id: string; nombre: string } | null = null;

  if (clienteId) {
    const existente = await prisma.cliente.findUnique({
      where: { id: clienteId },
      select: { id: true, nombre: true },
    });
    if (!existente) return { error: "La clienta seleccionada no existe." };
    cliente = existente;
  } else if (nuevoClienteNombre) {
    cliente = await encontrarOCrearCliente({
      nombre: nuevoClienteNombre,
      telefono: nuevoClienteTelefono || null,
    });
  }

  if (!cliente) {
    return { error: "Selecciona una clienta o escribe el nombre de una nueva." };
  }

  let encargo: { id: string } | null = null;

  if (encargoId) {
    const encontrado = await prisma.encargo.findUnique({
      where: { id: encargoId },
      select: { id: true, clienteId: true, ventaId: true },
    });

    if (!encontrado) return { error: "El encargo no existe." };
    if (encontrado.clienteId !== cliente.id) {
      return { error: "El encargo pertenece a otra clienta." };
    }
    if (encontrado.ventaId) {
      return { error: "Este encargo ya tiene una venta registrada." };
    }

    encargo = encontrado;
  }

  await prisma.$transaction(async (tx) => {
    const venta = await tx.venta.create({
      data: {
        clienteId: cliente.id,
        fecha,
        descripcion,
        montoCentavos,
      },
      select: { id: true },
    });

    if (abonoCentavos > 0) {
      await tx.abono.create({
        data: {
          clienteId: cliente.id,
          fecha,
          montoCentavos: abonoCentavos,
          metodo,
          nota: "Abono inicial",
        },
      });
    }

    if (encargo) {
      await tx.encargo.update({
        where: { id: encargo.id },
        data: { estado: EstadoEncargo.ENTREGADO, ventaId: venta.id },
      });
    }

    return venta;
  });

  if (encargo) {
    redirect(`/encargos/${encargo.id}?ok=venta`);
  }

  redirect(`/clientes/${cliente.id}?ok=venta`);
}

export async function crearAbonoAction(
  _prev: MovimientoFormState,
  formData: FormData,
): Promise<MovimientoFormState> {
  await requireSession();

  const clienteId = String(formData.get("clienteId") ?? "").trim();
  const montoRaw = String(formData.get("monto") ?? "").trim();
  const fechaRaw = String(formData.get("fecha") ?? "").trim();
  const metodo = parseMetodo(formData.get("metodo"));
  const nota = String(formData.get("nota") ?? "").trim();

  if (!clienteId) return { error: "Selecciona una clienta." };

  const montoCentavos = parseMoneyToCents(montoRaw);
  if (montoCentavos === null || montoCentavos <= 0) {
    return { error: "Escribe un monto válido mayor que cero." };
  }

  const fecha = fechaRaw ? parseDateInput(fechaRaw) : todayDateOnly();
  if (!fecha) return { error: "La fecha no es válida." };

  if (nota.length > 300) return { error: "La nota es demasiado larga." };

  const cliente = await getClienteSaldoCentavos(clienteId);
  if (!cliente) return { error: "La clienta no existe." };

  if (cliente.saldoCentavos <= 0) {
    return { error: "Esta clienta no tiene saldo pendiente." };
  }

  if (montoCentavos > cliente.saldoCentavos) {
    return {
      error: `El abono no puede superar el saldo pendiente de ${new Intl.NumberFormat("es-VE", {
        style: "currency",
        currency: "USD",
        currencyDisplay: "narrowSymbol",
        minimumFractionDigits: 2,
      }).format(cliente.saldoCentavos / 100)}.`,
    };
  }

  await prisma.abono.create({
    data: {
      clienteId,
      fecha,
      montoCentavos,
      metodo,
      nota: nota || null,
    },
  });

  redirect(`/clientes/${clienteId}?ok=abono`);
}

export async function anularVentaAction(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  const clienteId = String(formData.get("clienteId") ?? "");
  if (!id || !clienteId) redirect("/clientes");

  await prisma.venta.update({
    where: { id },
    data: { anuladaEn: new Date() },
  });

  redirect(`/clientes/${clienteId}?ok=anulada`);
}

export async function anularAbonoAction(formData: FormData): Promise<void> {
  await requireSession();

  const id = String(formData.get("id") ?? "");
  const clienteId = String(formData.get("clienteId") ?? "");
  if (!id || !clienteId) redirect("/clientes");

  await prisma.abono.update({
    where: { id },
    data: { anuladoEn: new Date() },
  });

  redirect(`/clientes/${clienteId}?ok=anulado`);
}
