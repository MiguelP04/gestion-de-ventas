import "server-only";

import type { Abono, Cliente, Venta } from "@prisma/client";
import { EstadoEncargo, Prisma } from "@prisma/client";
import { prisma } from "./db";
import { addDays, currentMonthKey, monthRange, todayDateOnly } from "./dates";
import { normalizeText, onlyDigits } from "./utils";

export type ClienteConSaldo = Pick<Cliente, "id" | "nombre" | "telefono" | "notas" | "creadoEn"> & {
  totalVentasCentavos: number;
  totalAbonosCentavos: number;
  saldoCentavos: number;
  ultimoAbono: Date | null;
};

export type Movimiento = {
  tipo: "venta" | "abono";
  id: string;
  fecha: Date;
  montoCentavos: number;
  descripcion: string;
  metodo?: string | null;
  nota?: string | null;
  importada: boolean;
  creadoEn: Date;
};

export type ClienteDetalle = ClienteConSaldo & {
  movimientos: Movimiento[];
};

export type EncargoConCliente = {
  id: string;
  clienteId: string;
  descripcion: string;
  cantidad: number;
  nota: string | null;
  fecha: Date;
  estado: EstadoEncargo;
  ventaId: string | null;
  creadoEn: Date;
  actualizadoEn: Date;
  cliente: Pick<Cliente, "id" | "nombre" | "telefono">;
};

export async function getClientesConSaldo(): Promise<ClienteConSaldo[]> {
  const [clientes, ventas, abonos, ultimosAbonos] = await Promise.all([
    prisma.cliente.findMany({ orderBy: { nombre: "asc" } }),
    prisma.venta.groupBy({
      by: ["clienteId"],
      where: { anuladaEn: null },
      _sum: { montoCentavos: true },
    }),
    prisma.abono.groupBy({
      by: ["clienteId"],
      where: { anuladoEn: null },
      _sum: { montoCentavos: true },
    }),
    prisma.abono.groupBy({
      by: ["clienteId"],
      where: { anuladoEn: null },
      _max: { fecha: true },
    }),
  ]);

  const ventasMap = new Map(ventas.map((row) => [row.clienteId, row._sum.montoCentavos ?? 0]));
  const abonosMap = new Map(abonos.map((row) => [row.clienteId, row._sum.montoCentavos ?? 0]));
  const ultimoMap = new Map(ultimosAbonos.map((row) => [row.clienteId, row._max.fecha]));

  return clientes.map((cliente) => {
    const totalVentasCentavos = ventasMap.get(cliente.id) ?? 0;
    const totalAbonosCentavos = abonosMap.get(cliente.id) ?? 0;
    return {
      id: cliente.id,
      nombre: cliente.nombre,
      telefono: cliente.telefono,
      notas: cliente.notas,
      creadoEn: cliente.creadoEn,
      totalVentasCentavos,
      totalAbonosCentavos,
      saldoCentavos: totalVentasCentavos - totalAbonosCentavos,
      ultimoAbono: ultimoMap.get(cliente.id) ?? null,
    };
  });
}

export function filtrarClientes(
  clientes: ClienteConSaldo[],
  query: string,
): ClienteConSaldo[] {
  const q = query.trim();
  if (!q) return clientes;
  const nombre = normalizeText(q);
  const digitos = onlyDigits(q);

  return clientes.filter((cliente) => {
    const coincideNombre = nombre.length > 0 && normalizeText(cliente.nombre).includes(nombre);
    const coincideTelefono =
      digitos.length > 0 && onlyDigits(cliente.telefono ?? "").includes(digitos);
    return coincideNombre || coincideTelefono;
  });
}

export async function getClienteDetalle(id: string): Promise<ClienteDetalle | null> {
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    include: {
      ventas: {
        where: { anuladaEn: null },
        orderBy: [{ fecha: "desc" }, { creadoEn: "desc" }],
      },
      abonos: {
        where: { anuladoEn: null },
        orderBy: [{ fecha: "desc" }, { creadoEn: "desc" }],
      },
    },
  });

  if (!cliente) return null;

  const totalVentasCentavos = cliente.ventas.reduce((sum, venta) => sum + venta.montoCentavos, 0);
  const totalAbonosCentavos = cliente.abonos.reduce((sum, abono) => sum + abono.montoCentavos, 0);
  const ultimoAbono = cliente.abonos[0]?.fecha ?? null;

  const movimientos: Movimiento[] = [
    ...cliente.ventas.map((venta: Venta) => ({
      tipo: "venta" as const,
      id: venta.id,
      fecha: venta.fecha,
      montoCentavos: venta.montoCentavos,
      descripcion: venta.descripcion,
      importada: Boolean(venta.importacionId),
      creadoEn: venta.creadoEn,
    })),
    ...cliente.abonos.map((abono: Abono) => ({
      tipo: "abono" as const,
      id: abono.id,
      fecha: abono.fecha,
      montoCentavos: abono.montoCentavos,
      descripcion: abono.nota || abono.metodo || "Abono",
      metodo: abono.metodo,
      nota: abono.nota,
      importada: Boolean(abono.importacionId),
      creadoEn: abono.creadoEn,
    })),
  ].sort((a, b) => {
    const diff = b.fecha.getTime() - a.fecha.getTime();
    if (diff !== 0) return diff;
    return b.creadoEn.getTime() - a.creadoEn.getTime();
  });

  return {
    id: cliente.id,
    nombre: cliente.nombre,
    telefono: cliente.telefono,
    notas: cliente.notas,
    creadoEn: cliente.creadoEn,
    totalVentasCentavos,
    totalAbonosCentavos,
    saldoCentavos: totalVentasCentavos - totalAbonosCentavos,
    ultimoAbono,
    movimientos,
  };
}

const ESTADOS_ENCARGO: EstadoEncargo[] = [
  EstadoEncargo.PENDIENTE,
  EstadoEncargo.COMPRADO,
  EstadoEncargo.ENTREGADO,
  EstadoEncargo.CANCELADO,
];

export function esEstadoEncargo(value: string): value is EstadoEncargo {
  return (ESTADOS_ENCARGO as string[]).includes(value);
}

export async function getEncargos(opciones: {
  estado?: EstadoEncargo | "TODOS";
  q?: string;
} = {}): Promise<EncargoConCliente[]> {
  const where: Prisma.EncargoWhereInput = {};

  if (opciones.estado && opciones.estado !== "TODOS") {
    where.estado = opciones.estado;
  }

  const q = opciones.q?.trim();
  if (q) {
    where.OR = [
      { descripcion: { contains: q, mode: "insensitive" } },
      { nota: { contains: q, mode: "insensitive" } },
      { cliente: { nombre: { contains: q, mode: "insensitive" } } },
    ];
  }

  return prisma.encargo.findMany({
    where,
    include: { cliente: { select: { id: true, nombre: true, telefono: true } } },
    orderBy: [{ fecha: "desc" }, { creadoEn: "desc" }],
  });
}

export async function getEncargoDetalle(id: string): Promise<EncargoConCliente | null> {
  return prisma.encargo.findUnique({
    where: { id },
    include: { cliente: { select: { id: true, nombre: true, telefono: true } } },
  });
}

export async function getEncargosPorEstado(): Promise<Record<EstadoEncargo, number>> {
  const filas = await prisma.encargo.groupBy({
    by: ["estado"],
    _count: { _all: true },
  });

  const conteos: Record<EstadoEncargo, number> = {
    PENDIENTE: 0,
    COMPRADO: 0,
    ENTREGADO: 0,
    CANCELADO: 0,
  };

  for (const fila of filas) {
    conteos[fila.estado] = fila._count._all;
  }

  return conteos;
}

export async function getClienteSaldoCentavos(
  clienteId: string,
): Promise<{ saldoCentavos: number; nombre: string } | null> {
  const cliente = await prisma.cliente.findUnique({
    where: { id: clienteId },
    select: { nombre: true },
  });
  if (!cliente) return null;

  const [ventas, abonos] = await Promise.all([
    prisma.venta.aggregate({
      where: { clienteId, anuladaEn: null },
      _sum: { montoCentavos: true },
    }),
    prisma.abono.aggregate({
      where: { clienteId, anuladoEn: null },
      _sum: { montoCentavos: true },
    }),
  ]);

  return {
    nombre: cliente.nombre,
    saldoCentavos: (ventas._sum.montoCentavos ?? 0) - (abonos._sum.montoCentavos ?? 0),
  };
}

export async function getDashboardData() {
  const mes = currentMonthKey();
  const { start: mesInicio, end: mesFin } = monthRange(mes);
  const hoy = todayDateOnly();
  const manana = addDays(hoy, 1);

  const [clientes, ventasMes, abonosMes, ventasHoy, abonosHoy, encargosPendientes] = await Promise.all([
    getClientesConSaldo(),
    prisma.venta.aggregate({
      where: {
        anuladaEn: null,
        importacionId: null,
        fecha: { gte: mesInicio, lt: mesFin },
      },
      _sum: { montoCentavos: true },
      _count: true,
    }),
    prisma.abono.aggregate({
      where: {
        anuladoEn: null,
        importacionId: null,
        fecha: { gte: mesInicio, lt: mesFin },
      },
      _sum: { montoCentavos: true },
      _count: true,
    }),
    prisma.venta.aggregate({
      where: {
        anuladaEn: null,
        importacionId: null,
        fecha: { gte: hoy, lt: manana },
      },
      _sum: { montoCentavos: true },
    }),
    prisma.abono.aggregate({
      where: {
        anuladoEn: null,
        importacionId: null,
        fecha: { gte: hoy, lt: manana },
      },
      _sum: { montoCentavos: true },
    }),
    prisma.encargo.count({
      where: { estado: { in: [EstadoEncargo.PENDIENTE, EstadoEncargo.COMPRADO] } },
    }),
  ]);

  const conDeuda = clientes.filter((cliente) => cliente.saldoCentavos > 0);

  return {
    totalPorCobrarCentavos: conDeuda.reduce((sum, cliente) => sum + cliente.saldoCentavos, 0),
    clientesConDeuda: conDeuda.length,
    totalClientes: clientes.length,
    clientesConSaldo: conDeuda.sort((a, b) => b.saldoCentavos - a.saldoCentavos),
    ventasMesCentavos: ventasMes._sum.montoCentavos ?? 0,
    ventasMesCantidad: ventasMes._count,
    abonosMesCentavos: abonosMes._sum.montoCentavos ?? 0,
    abonosMesCantidad: abonosMes._count,
    ventasHoyCentavos: ventasHoy._sum.montoCentavos ?? 0,
    abonosHoyCentavos: abonosHoy._sum.montoCentavos ?? 0,
    encargosPendientes,
    mes,
  };
}

export async function getReporte(mes: string) {
  const { start, end, label } = monthRange(mes);

  const [ventas, abonos, clientes] = await Promise.all([
    prisma.venta.findMany({
      where: { anuladaEn: null, fecha: { gte: start, lt: end } },
      include: { cliente: { select: { id: true, nombre: true } } },
      orderBy: [{ fecha: "desc" }, { creadoEn: "desc" }],
    }),
    prisma.abono.findMany({
      where: { anuladoEn: null, fecha: { gte: start, lt: end } },
      include: { cliente: { select: { id: true, nombre: true } } },
      orderBy: [{ fecha: "desc" }, { creadoEn: "desc" }],
    }),
    getClientesConSaldo(),
  ]);

  const ventasNuevas = ventas.filter((venta) => !venta.importacionId);
  const abonosNuevos = abonos.filter((abono) => !abono.importacionId);
  const ventasImportadas = ventas.filter((venta) => Boolean(venta.importacionId));
  const abonosImportados = abonos.filter((abono) => Boolean(abono.importacionId));

  const conDeuda = clientes.filter((cliente) => cliente.saldoCentavos > 0);

  return {
    mes,
    label,
    start,
    end,
    ventas,
    abonos,
    ventasNuevas,
    abonosNuevos,
    ventasImportadas,
    abonosImportados,
    totalVentasCentavos: ventasNuevas.reduce((sum, venta) => sum + venta.montoCentavos, 0),
    totalAbonosCentavos: abonosNuevos.reduce((sum, abono) => sum + abono.montoCentavos, 0),
    totalVentasImportadasCentavos: ventasImportadas.reduce((sum, venta) => sum + venta.montoCentavos, 0),
    totalAbonosImportadosCentavos: abonosImportados.reduce((sum, abono) => sum + abono.montoCentavos, 0),
    totalPorCobrarCentavos: conDeuda.reduce((sum, cliente) => sum + cliente.saldoCentavos, 0),
    clientesConDeuda: conDeuda.length,
  };
}

export async function getImportacionesRecientes() {
  return prisma.importacion.findMany({
    orderBy: { creadoEn: "desc" },
    take: 10,
    include: {
      _count: { select: { ventas: true, abonos: true, clientes: true } },
    },
  });
}
