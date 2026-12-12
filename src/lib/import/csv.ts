"use client";

import Papa from "papaparse";
import { parseMoneyToCents } from "../money";
import { normalizeText } from "../utils";
import type { FilaImportada } from "./types";
import { normalizarTipo } from "./process";

type CsvRow = Record<string, string | undefined>;

const ALIASES: Record<string, string[]> = {
  cliente: ["cliente", "nombre", "clienta", "persona"],
  telefono: ["telefono", "teléfono", "tlf", "celular", "whatsapp"],
  tipo: ["tipo", "movimiento", "clase"],
  concepto: ["concepto", "articulo", "artículo", "descripcion", "descripción", "producto"],
  monto: ["monto", "importe", "cantidad", "precio", "valor"],
  fecha: ["fecha", "fecha_abono", "fecha abono", "dia", "día"],
  nota: ["nota", "notas", "observacion", "observación", "detalle"],
};

function normalizarHeader(value: string): string {
  return normalizeText(value).replace(/\s+/g, "_");
}

function mapRow(row: CsvRow): Record<string, string> {
  const mapped: Record<string, string> = {};
  for (const [rawKey, rawValue] of Object.entries(row)) {
    const key = normalizarHeader(rawKey);
    const canonical = Object.entries(ALIASES).find(([, aliases]) =>
      aliases.some((alias) => normalizarHeader(alias) === key),
    )?.[0];
    if (canonical) {
      mapped[canonical] = (rawValue ?? "").toString().trim();
    }
  }
  return mapped;
}

export type ResultadoCsv = {
  filas: FilaImportada[];
  errores: string[];
};

export function parseCsv(text: string): ResultadoCsv {
  const errores: string[] = [];
  const parsed = Papa.parse<CsvRow>(text.replace(/^\uFEFF/, ""), {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
  });

  if (parsed.errors.length > 0) {
    for (const error of parsed.errors.slice(0, 5)) {
      errores.push(`Error de CSV en la fila ${(error.row ?? 0) + 2}: ${error.message}`);
    }
  }

  const filas: FilaImportada[] = [];

  parsed.data.forEach((rawRow, index) => {
    const row = mapRow(rawRow);
    const numeroFila = index + 2;
    const cliente = row.cliente?.trim();

    if (!cliente) {
      const tieneAlgunDato = Object.values(row).some((value) => value.trim().length > 0);
      if (tieneAlgunDato) {
        errores.push(`Fila ${numeroFila}: falta la columna "cliente".`);
      }
      return;
    }

    const tipo = normalizarTipo(row.tipo) ?? (row.concepto ? "articulo" : null);
    if (!tipo) {
      errores.push(`Fila ${numeroFila}: no se pudo determinar el tipo (articulo/abono).`);
      return;
    }

    const montoCentavos = parseMoneyToCents(row.monto ?? "");
    if (montoCentavos === null) {
      errores.push(`Fila ${numeroFila}: el monto "${row.monto ?? ""}" no es válido.`);
      return;
    }

    filas.push({
      cliente,
      telefono: row.telefono?.trim() || null,
      tipo,
      concepto: row.concepto?.trim() || null,
      montoCentavos,
      fecha: row.fecha?.trim() || null,
      nota: row.nota?.trim() || null,
    });
  });

  if (filas.length === 0 && errores.length === 0) {
    errores.push("El archivo no tiene filas con datos.");
  }

  return { filas, errores };
}
