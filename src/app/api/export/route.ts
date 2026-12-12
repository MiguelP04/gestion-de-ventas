import type { NextRequest } from "next/server";
import ExcelJS from "exceljs";
import { getValidSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { getClientesConSaldo } from "@/lib/queries";
import {
  formatDateDisplay,
  formatTimestamp,
  monthRange,
  parseMonthKey,
} from "@/lib/dates";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CURRENCY_FORMAT = '"$"#,##0.00';

function addSheetTitle(sheet: ExcelJS.Worksheet, title: string, subtitle: string) {
  sheet.mergeCells("A1:H1");
  const titleCell = sheet.getCell("A1");
  titleCell.value = title;
  titleCell.font = { bold: true, size: 16, color: { argb: "FF0F766E" } };
  titleCell.alignment = { vertical: "middle" };

  sheet.mergeCells("A2:H2");
  const subtitleCell = sheet.getCell("A2");
  subtitleCell.value = subtitle;
  subtitleCell.font = { size: 10, color: { argb: "FF78716C" } };

  sheet.getRow(1).height = 26;
  sheet.getRow(2).height = 18;
}

function styleHeaderRow(row: ExcelJS.Row) {
  row.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
  row.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0F766E" } };
  row.alignment = { vertical: "middle" };
  row.height = 22;
}

function setupColumns(sheet: ExcelJS.Worksheet, widths: number[]) {
  widths.forEach((width, index) => {
    sheet.getColumn(index + 1).width = width;
  });
}

export async function GET(request: NextRequest) {
  const session = await getValidSession();
  if (!session) {
    return new Response("No autorizado", { status: 401 });
  }

  const url = new URL(request.url);
  const todo = url.searchParams.get("todo") === "1";
  const mes = parseMonthKey(url.searchParams.get("mes") ?? undefined);
  const { start, end, label } = monthRange(mes);

  const dateFilter = todo ? {} : { fecha: { gte: start, lt: end } };

  const [clientes, ventas, abonos] = await Promise.all([
    getClientesConSaldo(),
    prisma.venta.findMany({
      where: dateFilter,
      include: { cliente: { select: { nombre: true, telefono: true } } },
      orderBy: [{ fecha: "asc" }, { creadoEn: "asc" }],
    }),
    prisma.abono.findMany({
      where: dateFilter,
      include: { cliente: { select: { nombre: true, telefono: true } } },
      orderBy: [{ fecha: "asc" }, { creadoEn: "asc" }],
    }),
  ]);

  const ventasActivas = ventas.filter((venta) => !venta.anuladaEn);
  const abonosActivos = abonos.filter((abono) => !abono.anuladoEn);
  const ventasNuevas = ventasActivas.filter((venta) => !venta.importacionId);
  const abonosNuevos = abonosActivos.filter((abono) => !abono.importacionId);
  const ventasImportadas = ventasActivas.filter((venta) => Boolean(venta.importacionId));
  const abonosImportados = abonosActivos.filter((abono) => Boolean(abono.importacionId));
  const conDeuda = clientes.filter((cliente) => cliente.saldoCentavos > 0);

  const workbook = new ExcelJS.Workbook();
  workbook.creator = "Gestión de Ventas";
  workbook.created = new Date();

  const resumen = workbook.addWorksheet("Resumen");
  setupColumns(resumen, [38, 22, 8, 8, 8, 8, 8, 8]);
  addSheetTitle(
    resumen,
    "Gestión de Ventas",
    `${todo ? "Todo el historial" : label} · Generado el ${formatTimestamp(new Date())}`,
  );

  const resumenRows: Array<[string, number | string]> = [
    ["Total por cobrar (saldo actual)", conDeuda.reduce((sum, c) => sum + c.saldoCentavos, 0) / 100],
    ["Clientas con deuda", conDeuda.length],
    ["Ventas nuevas del período", ventasNuevas.reduce((sum, v) => sum + v.montoCentavos, 0) / 100],
    ["Abonos nuevos del período", abonosNuevos.reduce((sum, a) => sum + a.montoCentavos, 0) / 100],
    ["Ventas importadas del período", ventasImportadas.reduce((sum, v) => sum + v.montoCentavos, 0) / 100],
    ["Abonos importados del período", abonosImportados.reduce((sum, a) => sum + a.montoCentavos, 0) / 100],
    ["Registros de ventas (incluye anuladas)", ventas.length],
    ["Registros de abonos (incluye anulados)", abonos.length],
  ];

  resumenRows.forEach(([labelText, value], index) => {
    const row = resumen.addRow([labelText, value]);
    row.getCell(1).font = { bold: index < 2 };
    if (typeof value === "number" && (index === 0 || (index >= 2 && index <= 5))) {
      row.getCell(2).numFmt = CURRENCY_FORMAT;
    }
  });

  resumen.addRow([]);
  const note = resumen.addRow([
    "Nota: las hojas de detalle incluyen los movimientos anulados, marcados como Anulada. Los totales solo consideran movimientos activos.",
  ]);
  resumen.mergeCells(`A${note.number}:H${note.number}`);
  note.font = { italic: true, size: 9, color: { argb: "FF78716C" } };

  const saldos = workbook.addWorksheet("Saldos");
  setupColumns(saldos, [28, 18, 16, 16, 16, 16]);
  addSheetTitle(saldos, "Saldos por clienta", todo ? "Historial completo" : label);
  const saldosHeader = saldos.addRow([
    "Cliente",
    "Teléfono",
    "Total vendido",
    "Total abonado",
    "Saldo",
    "Último abono",
  ]);
  styleHeaderRow(saldosHeader);
  clientes.forEach((cliente) => {
    const row = saldos.addRow([
      cliente.nombre,
      cliente.telefono ?? "",
      cliente.totalVentasCentavos / 100,
      cliente.totalAbonosCentavos / 100,
      cliente.saldoCentavos / 100,
      cliente.ultimoAbono ? formatDateDisplay(cliente.ultimoAbono) : "",
    ]);
    row.getCell(3).numFmt = CURRENCY_FORMAT;
    row.getCell(4).numFmt = CURRENCY_FORMAT;
    row.getCell(5).numFmt = CURRENCY_FORMAT;
    if (cliente.saldoCentavos > 0) {
      row.getCell(5).font = { bold: true, color: { argb: "FFB45309" } };
    } else if (cliente.saldoCentavos < 0) {
      row.getCell(5).font = { bold: true, color: { argb: "FF15803D" } };
    }
  });
  saldos.autoFilter = { from: "A4", to: "F4" };
  saldos.views = [{ state: "frozen", ySplit: 4 }];

  const ventasSheet = workbook.addWorksheet("Ventas");
  setupColumns(ventasSheet, [14, 26, 18, 40, 16, 14, 14]);
  addSheetTitle(ventasSheet, "Ventas y artículos", todo ? "Historial completo" : label);
  const ventasHeader = ventasSheet.addRow([
    "Fecha",
    "Cliente",
    "Teléfono",
    "Descripción",
    "Monto",
    "Origen",
    "Estado",
  ]);
  styleHeaderRow(ventasHeader);
  ventas.forEach((venta) => {
    const row = ventasSheet.addRow([
      formatDateDisplay(venta.fecha),
      venta.cliente.nombre,
      venta.cliente.telefono ?? "",
      venta.descripcion,
      venta.montoCentavos / 100,
      venta.importacionId ? "Importado" : "Nueva",
      venta.anuladaEn ? "Anulada" : "Activa",
    ]);
    row.getCell(5).numFmt = CURRENCY_FORMAT;
  });
  ventasSheet.autoFilter = { from: "A4", to: "G4" };
  ventasSheet.views = [{ state: "frozen", ySplit: 4 }];

  const abonosSheet = workbook.addWorksheet("Abonos");
  setupColumns(abonosSheet, [14, 26, 18, 16, 16, 32, 14, 14]);
  addSheetTitle(abonosSheet, "Abonos", todo ? "Historial completo" : label);
  const abonosHeader = abonosSheet.addRow([
    "Fecha",
    "Cliente",
    "Teléfono",
    "Monto",
    "Método",
    "Nota",
    "Origen",
    "Estado",
  ]);
  styleHeaderRow(abonosHeader);
  abonos.forEach((abono) => {
    const row = abonosSheet.addRow([
      formatDateDisplay(abono.fecha),
      abono.cliente.nombre,
      abono.cliente.telefono ?? "",
      abono.montoCentavos / 100,
      abono.metodo ?? "",
      abono.nota ?? "",
      abono.importacionId ? "Importado" : "Nuevo",
      abono.anuladoEn ? "Anulado" : "Activo",
    ]);
    row.getCell(4).numFmt = CURRENCY_FORMAT;
  });
  abonosSheet.autoFilter = { from: "A4", to: "H4" };
  abonosSheet.views = [{ state: "frozen", ySplit: 4 }];

  const workbookBuffer = await workbook.xlsx.writeBuffer();
  const bytes = new Uint8Array(workbookBuffer);
  const filename = `gestion-ventas-${todo ? "respaldo" : mes}.xlsx`;

  return new Response(bytes, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
