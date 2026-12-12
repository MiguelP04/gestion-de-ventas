import Link from "next/link";
import { CheckCircle2, FileSpreadsheet, Info, Undo2 } from "lucide-react";
import { getImportacionesRecientes } from "@/lib/queries";
import { formatTimestamp, todayDateOnly, formatDateInput } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { PageHeader } from "@/components/page-header";
import { ImportForm } from "@/components/import-form";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { deshacerImportacionAction } from "@/lib/actions/importar";

export const dynamic = "force-dynamic";

export default async function ImportarPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const params = await searchParams;
  const importaciones = await getImportacionesRecientes();
  const hoy = formatDateInput(todayDateOnly());

  return (
    <main className="animate-in pb-8">
      <PageHeader
        title="Importar deudas"
        subtitle="Carga el historial que tienes en papel"
        backHref="/inicio"
      />

      {params.ok === "deshecha" ? (
        <div className="mx-5 mb-3 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
          Importación deshecha correctamente.
        </div>
      ) : null}

      {params.error === "no-existe" ? (
        <div className="mx-5 mb-3 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          Esa importación no existe o ya fue deshecha.
        </div>
      ) : null}

      <section className="px-5">
        <Card className="mb-4 border-primary/20 bg-primary-soft/30">
          <div className="flex items-start gap-2.5">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
            <div className="space-y-1.5 text-sm">
              <p className="font-semibold">Formato del archivo</p>
              <p className="text-muted-foreground">
                Columnas: <code className="rounded bg-card px-1 py-0.5 text-xs">cliente</code>,{" "}
                <code className="rounded bg-card px-1 py-0.5 text-xs">telefono</code>,{" "}
                <code className="rounded bg-card px-1 py-0.5 text-xs">tipo</code>,{" "}
                <code className="rounded bg-card px-1 py-0.5 text-xs">concepto</code>,{" "}
                <code className="rounded bg-card px-1 py-0.5 text-xs">monto</code>,{" "}
                <code className="rounded bg-card px-1 py-0.5 text-xs">fecha</code>,{" "}
                <code className="rounded bg-card px-1 py-0.5 text-xs">nota</code>.
              </p>
              <p className="text-muted-foreground">
                Usa <strong>articulo</strong> para lo que se llevó y <strong>abono</strong> para
                cada pago. La app calcula el saldo sola.
              </p>
              <p className="text-muted-foreground">
                Si el papel solo tiene un total, pon una sola fila de artículo con el concepto
                “Artículos varios”.
              </p>
            </div>
          </div>
        </Card>

        <ImportForm fechaCorteDefault={hoy} />
      </section>

      <section className="mt-6 px-5">
        <h2 className="mb-2 text-sm font-semibold">Historial de importaciones</h2>
        {importaciones.length === 0 ? (
          <Card className="p-5 text-center">
            <FileSpreadsheet className="mx-auto mb-2 h-6 w-6 text-muted-foreground" />
            <p className="text-sm font-medium">Todavía no has importado nada</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Cuando cargues tu primer archivo aparecerá aquí.
            </p>
          </Card>
        ) : (
          <div className="space-y-2">
            {importaciones.map((importacion) => {
              const deshecha = Boolean(importacion.anuladaEn);
              return (
                <Card key={importacion.id} className={deshecha ? "opacity-70" : ""}>
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        deshecha ? "bg-muted text-muted-foreground" : "bg-primary-soft text-primary"
                      }`}
                    >
                      {deshecha ? <Undo2 className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <p className="truncate text-sm font-semibold">{importacion.archivo}</p>
                        <Badge variant={deshecha ? "default" : "success"}>
                          {deshecha ? "Deshecha" : "Activa"}
                        </Badge>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatTimestamp(importacion.creadoEn)} · {importacion.totalClientes} clientas
                      </p>
                      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-xl bg-muted px-2.5 py-2">
                          <p className="text-muted-foreground">Artículos</p>
                          <p className="font-semibold tabular">
                            {formatMoney(importacion.totalVentasCentavos)}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {importacion.totalVentas} registros
                          </p>
                        </div>
                        <div className="rounded-xl bg-muted px-2.5 py-2">
                          <p className="text-muted-foreground">Abonos</p>
                          <p className="font-semibold tabular text-success">
                            − {formatMoney(importacion.totalAbonosCentavos)}
                          </p>
                          <p className="text-[10px] text-muted-foreground">
                            {importacion.totalAbonos} registros
                          </p>
                        </div>
                      </div>
                      {!deshecha ? (
                        <form action={deshacerImportacionAction} className="mt-2">
                          <input type="hidden" name="id" value={importacion.id} />
                          <ConfirmButton
                            message="¿Deshacer esta importación completa? Se eliminarán los artículos y abonos de este lote."
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-danger hover:bg-danger-soft"
                          >
                            Deshacer importación
                          </ConfirmButton>
                        </form>
                      ) : null}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-6 px-5">
        <Link href="/reportes" className="text-xs font-semibold text-primary underline">
          Ver reportes y exportar a Excel
        </Link>
      </section>
    </main>
  );
}
