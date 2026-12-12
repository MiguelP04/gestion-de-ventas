import { parseDateInput, parseFlexibleDate } from "../dates";
import { normalizeText, onlyDigits } from "../utils";
import type {
  FilaImportada,
  GrupoImportado,
  ResultadoProcesarImportacion,
  TipoMovimientoImportado,
} from "./types";

export function normalizarTipo(valor: string | null | undefined): TipoMovimientoImportado | null {
  const tipo = normalizeText(valor ?? "");
  if (!tipo) return null;
  if (tipo.includes("abon") || tipo.includes("pago")) return "abono";
  if (tipo.includes("art") || tipo.includes("venta") || tipo.includes("cargo")) return "articulo";
  return null;
}

function claveGrupo(nombre: string, telefono: string | null): string {
  const digits = onlyDigits(telefono ?? "");
  if (digits.length > 0) return `tel:${digits}`;
  return `nom:${normalizeText(nombre)}`;
}

export function agruparYValidar(
  filas: FilaImportada[],
  fechaCorteInput: string,
): ResultadoProcesarImportacion {
  const errores: string[] = [];
  const advertencias: string[] = [];
  const fechaCorte = parseDateInput(fechaCorteInput);

  if (!fechaCorte) {
    return {
      grupos: [],
      errores: ["La fecha de corte no es válida."],
      advertencias: [],
      totalArticulosCentavos: 0,
      totalAbonosCentavos: 0,
      saldoCentavos: 0,
      totalFilas: filas.length,
    };
  }

  const gruposMap = new Map<string, GrupoImportado>();
  const nombresPorTelefono = new Map<string, Set<string>>();

  filas.forEach((fila, index) => {
    const numeroFila = index + 2; // la fila 1 es el encabezado
    const nombre = fila.cliente.trim();
    if (!nombre) {
      errores.push(`Fila ${numeroFila}: falta el nombre de la clienta.`);
      return;
    }

    if (!Number.isFinite(fila.montoCentavos) || fila.montoCentavos <= 0) {
      errores.push(`Fila ${numeroFila}: el monto debe ser mayor que cero.`);
      return;
    }

    if (fila.tipo !== "articulo" && fila.tipo !== "abono") {
      errores.push(`Fila ${numeroFila}: el tipo debe ser "articulo" o "abono".`);
      return;
    }

    if (fila.tipo === "articulo" && !fila.concepto?.trim()) {
      errores.push(`Fila ${numeroFila}: el artículo necesita un concepto.`);
      return;
    }

    let fecha = fila.fecha?.trim() ? parseFlexibleDate(fila.fecha) : null;
    if (fila.tipo === "abono" && !fecha) {
      errores.push(`Fila ${numeroFila}: el abono necesita una fecha válida (dd/mm/aaaa).`);
      return;
    }
    if (fila.tipo === "articulo" && !fecha) {
      fecha = fechaCorte;
      advertencias.push(`Fila ${numeroFila}: artículo sin fecha, se usará la fecha de corte.`);
    }

    const telefono = fila.telefono?.trim() || null;
    const key = claveGrupo(nombre, telefono);

    let grupo = gruposMap.get(key);
    if (!grupo) {
      grupo = {
        key,
        nombre,
        telefono,
        articulos: [],
        abonos: [],
        totalArticulosCentavos: 0,
        totalAbonosCentavos: 0,
        saldoCentavos: 0,
      };
      gruposMap.set(key, grupo);
    }

    const normalizada: FilaImportada = {
      cliente: nombre,
      telefono,
      tipo: fila.tipo,
      concepto: fila.concepto?.trim() || null,
      montoCentavos: fila.montoCentavos,
      fecha: fecha ? fecha.toISOString().slice(0, 10) : null,
      nota: fila.nota?.trim() || null,
    };

    if (fila.tipo === "articulo") {
      grupo.articulos.push(normalizada);
      grupo.totalArticulosCentavos += fila.montoCentavos;
    } else {
      grupo.abonos.push(normalizada);
      grupo.totalAbonosCentavos += fila.montoCentavos;
    }
    grupo.saldoCentavos = grupo.totalArticulosCentavos - grupo.totalAbonosCentavos;

    if (telefono) {
      const digits = onlyDigits(telefono);
      const nombres = nombresPorTelefono.get(digits) ?? new Set<string>();
      nombres.add(normalizeText(nombre));
      nombresPorTelefono.set(digits, nombres);
    }
  });

  const grupos = Array.from(gruposMap.values()).sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es"),
  );

  for (const [telefono, nombres] of nombresPorTelefono) {
    if (nombres.size > 1) {
      advertencias.push(
        `El teléfono ${telefono} aparece con varios nombres. Revisa si son la misma persona.`,
      );
    }
  }

  const nombres = new Map<string, string[]>();
  for (const grupo of grupos) {
    const normalizado = normalizeText(grupo.nombre);
    const lista = nombres.get(normalizado) ?? [];
    lista.push(grupo.key);
    nombres.set(normalizado, lista);
  }
  for (const [nombre, keys] of nombres) {
    if (keys.length > 1) {
      advertencias.push(
        `Hay varias clientas llamadas "${nombre}". Si son personas distintas, agrega el teléfono para separarlas.`,
      );
    }
  }

  for (const grupo of grupos) {
    if (grupo.articulos.length === 0) {
      advertencias.push(
        `"${grupo.nombre}" solo tiene abonos. Revisa si falta cargar algún artículo.`,
      );
    }
    if (grupo.saldoCentavos < 0) {
      advertencias.push(
        `"${grupo.nombre}" tiene abonos mayores que los artículos (saldo a favor). Revisa el papel.`,
      );
    }
  }

  return {
    grupos,
    errores,
    advertencias,
    totalArticulosCentavos: grupos.reduce((sum, grupo) => sum + grupo.totalArticulosCentavos, 0),
    totalAbonosCentavos: grupos.reduce((sum, grupo) => sum + grupo.totalAbonosCentavos, 0),
    saldoCentavos: grupos.reduce((sum, grupo) => sum + grupo.saldoCentavos, 0),
    totalFilas: filas.length,
  };
}
