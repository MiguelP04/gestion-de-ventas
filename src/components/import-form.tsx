"use client";

import { useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { formatDateDisplay, parseDateInput, todayDateOnly, formatDateInput } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { parseCsv } from "@/lib/import/csv";
import { agruparYValidar } from "@/lib/import/process";
import type { FilaImportada } from "@/lib/import/types";
import {
  confirmarImportacionAction,
  deshacerImportacionAction,
  type ImportarState,
} from "@/lib/actions/importar";
import { Card } from "./ui/card";
import { Badge } from "./ui/badge";
import { SubmitButton } from "./ui/submit-button";
import { ConfirmButton } from "./ui/confirm-button";
import { buttonStyles } from "./ui/button";

export function ImportForm({ fechaCorteDefault }: { fechaCorteDefault: string }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fechaCorte, setFechaCorte] = useState(fechaCorteDefault);
  const [archivo, setArchivo] = useState("");
  const [filas, setFilas] = useState<FilaImportada[]>([]);
  const [csvErrores, setCsvErrores] = useState<string[]>([]);
  const [importState, setImportState] = useState<ImportarState>({});
  const [isPending, startTransition] = useTransition();

  const resultado = useMemo(
    () => (filas.length > 0 ? agruparYValidar(filas, fechaCorte) : null),
    [filas, fechaCorte],
  );

  const errores = [...csvErrores, ...(resultado?.errores ?? [])];
  const advertencias = resultado?.advertencias ?? [];
  const puedeImportar = filas.length > 0 && errores.length === 0 && !isPending;

  const limpiar = () => {
    setArchivo("");
    setFilas([]);
    setCsvErrores([]);
    setImportState({});
    if (fileRef.current) fileRef.current.value = "";
  };

  const leerArchivo = async (file: File) => {
    setImportState({});
    setArchivo(file.name);
    setCsvErrores([]);

    if (file.size > 2 * 1024 * 1024) {
      setFilas([]);
      setCsvErrores(["El archivo es demasiado grande. Usa un CSV de menos de 2 MB."]);
      return;
    }

    const text = await file.text();
    const parsed = parseCsv(text);
    setFilas(parsed.filas);
    setCsvErrores(parsed.errores);
  };

  const importar = () => {
    if (!puedeImportar) return;
    startTransition(async () => {
      const result = await confirmarImportacionAction({
        archivo,
        fechaCorte,
        filas,
      });
      setImportState(result);
      if (result.ok) router.refresh();
    });
  };

  if (importState.ok) {
    return (
      <Card className="border-success/30 bg-success-soft/40">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-success text-white">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-success">Importación completada</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Se cargaron {importState.resumen?.clientes ?? 0} clientas,{" "}
              {importState.resumen?.ventas ?? 0} artículos y {importState.resumen?.abonos ?? 0} abonos.
              El saldo resultante es {formatMoney(importState.resumen?.saldoCentavos ?? 0)}.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <a href="/clientes" className={buttonStyles({ size: "sm" })}>
                Ver clientes
              </a>
              <button
                type="button"
                onClick={() => {
                  setImportState({});
                  limpiar();
                }}
                className={buttonStyles({ variant: "outline", size: "sm", className: "bg-card" })}
              >
                Importar otro archivo
              </button>
            </div>
            {importState.importacionId ? (
              <form action={deshacerImportacionAction} className="mt-3">
                <input type="hidden" name="id" value={importState.importacionId} />
                <ConfirmButton
                  message="¿Deshacer esta importación completa? Se eliminarán los artículos y abonos cargados en este lote."
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger-soft"
                >
                  Deshacer esta importación
                </ConfirmButton>
              </form>
            ) : null}
          </div>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="space-y-4">
        <div>
          <label htmlFor="archivo" className="mb-1.5 block text-sm font-medium">
            Archivo CSV
          </label>
          <input
            ref={fileRef}
            id="archivo"
            type="file"
            accept=".csv,text/csv"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void leerArchivo(file);
            }}
            className="block w-full text-sm text-muted-foreground file:mr-3 file:rounded-xl file:border-0 file:bg-primary file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-primary-foreground hover:file:bg-teal-800"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Descarga la{" "}
            <a href="/plantilla-importacion.csv" className="font-semibold text-primary underline">
              plantilla de ejemplo
            </a>{" "}
            y llénala en Excel.
          </p>
        </div>

        <div>
          <label htmlFor="fechaCorte" className="mb-1.5 block text-sm font-medium">
            Fecha de corte
          </label>
          <input
            id="fechaCorte"
            type="date"
            value={fechaCorte}
            onChange={(event) => setFechaCorte(event.target.value)}
            className="h-12 w-full rounded-2xl border border-border bg-card px-4 text-base shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Se usa para los artículos que no tengan fecha en el papel.
          </p>
        </div>

        {archivo ? (
          <div className="flex items-center justify-between rounded-2xl bg-muted px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <FileSpreadsheet className="h-4 w-4 shrink-0 text-primary" />
              <span className="truncate text-sm font-medium">{archivo}</span>
            </div>
            <button
              type="button"
              onClick={limpiar}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-card hover:text-foreground"
              aria-label="Quitar archivo"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}
      </Card>

      {errores.length > 0 ? (
        <Card className="border-danger/20 bg-danger-soft/40">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-danger" />
            <div>
              <p className="text-sm font-semibold text-danger">Revisa estos errores</p>
              <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs text-danger">
                {errores.slice(0, 10).map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
              {errores.length > 10 ? (
                <p className="mt-1 text-xs text-danger">Y {errores.length - 10} errores más...</p>
              ) : null}
            </div>
          </div>
        </Card>
      ) : null}

      {advertencias.length > 0 ? (
        <Card className="border-warning/20 bg-warning-soft/40">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
            <div>
              <p className="text-sm font-semibold text-warning">Advertencias</p>
              <ul className="mt-1 list-inside list-disc space-y-0.5 text-xs text-warning">
                {advertencias.slice(0, 10).map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </div>
          </div>
        </Card>
      ) : null}

      {resultado ? (
        <div className="space-y-3">
          <Card className="space-y-2 bg-primary-soft/30">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Clientas</span>
              <span className="font-semibold">{resultado.grupos.length}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Artículos</span>
              <span className="font-semibold tabular">{formatMoney(resultado.totalArticulosCentavos)}</span>
            </div>
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Abonos</span>
              <span className="font-semibold tabular text-success">
                − {formatMoney(resultado.totalAbonosCentavos)}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-primary/10 pt-2 text-base">
              <span className="font-medium">Saldo resultante</span>
              <span className="font-bold tabular">{formatMoney(resultado.saldoCentavos)}</span>
            </div>
          </Card>

          <div className="space-y-2">
            {resultado.grupos.map((grupo) => (
              <details key={grupo.key} className="group rounded-2xl border border-border bg-card">
                <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-bold text-primary">
                    {grupo.nombre.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{grupo.nombre}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {grupo.telefono || "Sin teléfono"} · {grupo.articulos.length} artículos ·{" "}
                      {grupo.abonos.length} abonos
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p
                      className={`text-sm font-bold tabular ${
                        grupo.saldoCentavos < 0 ? "text-warning" : ""
                      }`}
                    >
                      {formatMoney(grupo.saldoCentavos)}
                    </p>
                    <Badge variant={grupo.saldoCentavos < 0 ? "warning" : grupo.saldoCentavos === 0 ? "success" : "default"}>
                      {grupo.saldoCentavos < 0 ? "A favor" : grupo.saldoCentavos === 0 ? "Al día" : "Debe"}
                    </Badge>
                  </div>
                </summary>
                <div className="border-t border-border px-4 py-3">
                  <div className="space-y-1.5">
                    {grupo.articulos.map((articulo, index) => (
                      <div key={`a-${index}`} className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 truncate text-muted-foreground">
                          {articulo.concepto}
                          {articulo.fecha ? ` · ${formatDateDisplay(parseDateInput(articulo.fecha)!)}` : ""}
                        </span>
                        <span className="shrink-0 font-semibold tabular">
                          {formatMoney(articulo.montoCentavos)}
                        </span>
                      </div>
                    ))}
                    {grupo.abonos.map((abono, index) => (
                      <div key={`b-${index}`} className="flex items-center justify-between gap-2 text-xs">
                        <span className="min-w-0 truncate text-muted-foreground">
                          Abono
                          {abono.fecha ? ` · ${formatDateDisplay(parseDateInput(abono.fecha)!)}` : ""}
                          {abono.nota ? ` · ${abono.nota}` : ""}
                        </span>
                        <span className="shrink-0 font-semibold tabular text-success">
                          − {formatMoney(abono.montoCentavos)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </details>
            ))}
          </div>
        </div>
      ) : null}

      {importState.error ? (
        <div className="rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {importState.error}
        </div>
      ) : null}

      <button
        type="button"
        onClick={importar}
        disabled={!puedeImportar}
        className={buttonStyles({ size: "lg", className: "w-full" })}
      >
        {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
        {isPending ? "Importando..." : "Confirmar importación"}
      </button>

      <p className="text-center text-xs text-muted-foreground">
        La importación se puede deshacer completa desde esta misma pantalla.
      </p>
    </div>
  );
}
