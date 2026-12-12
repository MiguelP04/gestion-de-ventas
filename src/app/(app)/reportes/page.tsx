import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Download,
  FileSpreadsheet,
  ReceiptText,
  Users,
  Wallet,
} from "lucide-react";
import { getReporte } from "@/lib/queries";
import { addMonths, formatDateDisplay, parseMonthKey } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { PageHeader } from "@/components/page-header";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonStyles } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function ReportesPage({
  searchParams,
}: {
  searchParams: Promise<{ mes?: string }>;
}) {
  const params = await searchParams;
  const mes = parseMonthKey(params.mes);
  const reporte = await getReporte(mes);
  const mesAnterior = addMonths(mes, -1);
  const mesSiguiente = addMonths(mes, 1);

  return (
    <main className="animate-in pb-6">
      <PageHeader
        title="Reportes"
        subtitle={reporte.label}
        action={
          <Link
            href={`/api/export?mes=${mes}`}
            className={buttonStyles({ variant: "outline", size: "icon" })}
            aria-label="Exportar el mes a Excel"
          >
            <Download className="h-4 w-4" />
          </Link>
        }
      />

      <div className="flex items-center gap-2 px-5">
        <Link
          href={`/reportes?mes=${mesAnterior}`}
          className={buttonStyles({ variant: "outline", size: "icon" })}
          aria-label="Mes anterior"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <form action="/reportes" method="get" className="flex-1">
          <input
            type="month"
            name="mes"
            defaultValue={mes}
            className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm font-medium shadow-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15"
          />
        </form>
        <Link
          href={`/reportes?mes=${mesSiguiente}`}
          className={buttonStyles({ variant: "outline", size: "icon" })}
          aria-label="Mes siguiente"
        >
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <section className="mt-4 grid grid-cols-2 gap-3 px-5">
        <Card className="p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Vendido
          </p>
          <p className="mt-1 text-xl font-bold tabular">{formatMoney(reporte.totalVentasCentavos)}</p>
          <p className="text-[11px] text-muted-foreground">
            {reporte.ventasNuevas.length} {reporte.ventasNuevas.length === 1 ? "venta" : "ventas"}
          </p>
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Cobrado
          </p>
          <p className="mt-1 text-xl font-bold tabular text-success">
            {formatMoney(reporte.totalAbonosCentavos)}
          </p>
          <p className="text-[11px] text-muted-foreground">
            {reporte.abonosNuevos.length} {reporte.abonosNuevos.length === 1 ? "abono" : "abonos"}
          </p>
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Por cobrar
          </p>
          <p className="mt-1 text-xl font-bold tabular">{formatMoney(reporte.totalPorCobrarCentavos)}</p>
          <p className="text-[11px] text-muted-foreground">Saldo total actual</p>
        </Card>
        <Card className="p-3.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Deudoras
          </p>
          <p className="mt-1 text-xl font-bold tabular">{reporte.clientesConDeuda}</p>
          <p className="text-[11px] text-muted-foreground">Clientas con saldo</p>
        </Card>
      </section>

      <section className="mt-5 px-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Ventas del mes</h2>
          <Badge variant="outline">{reporte.ventasNuevas.length}</Badge>
        </div>
        {reporte.ventasNuevas.length > 0 ? (
          <Card className="divide-y divide-border overflow-hidden p-0">
            {reporte.ventasNuevas.map((venta) => (
              <Link
                key={venta.id}
                href={`/clientes/${venta.cliente.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                  <ReceiptText className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{venta.descripcion}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {venta.cliente.nombre} · {formatDateDisplay(venta.fecha)}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold tabular">{formatMoney(venta.montoCentavos)}</p>
              </Link>
            ))}
          </Card>
        ) : (
          <Card className="p-0">
            <EmptyState
              icon={<ReceiptText className="h-5 w-5" />}
              title="Sin ventas este mes"
              description="Las ventas nuevas aparecerán aquí."
            />
          </Card>
        )}
      </section>

      <section className="mt-5 px-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Abonos del mes</h2>
          <Badge variant="outline">{reporte.abonosNuevos.length}</Badge>
        </div>
        {reporte.abonosNuevos.length > 0 ? (
          <Card className="divide-y divide-border overflow-hidden p-0">
            {reporte.abonosNuevos.map((abono) => (
              <Link
                key={abono.id}
                href={`/clientes/${abono.cliente.id}`}
                className="flex items-center gap-3 px-4 py-3 hover:bg-muted/50"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-success-soft text-success">
                  <Wallet className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{abono.cliente.nombre}</p>
                  <p className="truncate text-xs text-muted-foreground">
                    {formatDateDisplay(abono.fecha)}
                    {abono.metodo ? ` · ${abono.metodo}` : ""}
                    {abono.nota ? ` · ${abono.nota}` : ""}
                  </p>
                </div>
                <p className="shrink-0 text-sm font-bold tabular text-success">
                  + {formatMoney(abono.montoCentavos)}
                </p>
              </Link>
            ))}
          </Card>
        ) : (
          <Card className="p-0">
            <EmptyState
              icon={<Wallet className="h-5 w-5" />}
              title="Sin abonos este mes"
              description="Los abonos nuevos aparecerán aquí."
            />
          </Card>
        )}
      </section>

      {reporte.ventasImportadas.length > 0 || reporte.abonosImportados.length > 0 ? (
        <section className="mt-5 px-5">
          <Card className="border-dashed bg-card/60 p-4">
            <div className="flex items-start gap-2">
              <Users className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
              <div>
                <p className="text-sm font-semibold">Saldos importados del papel</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Este mes hay {reporte.ventasImportadas.length} artículos y{" "}
                  {reporte.abonosImportados.length} abonos importados por{" "}
                  {formatMoney(reporte.totalVentasImportadasCentavos)} y{" "}
                  {formatMoney(reporte.totalAbonosImportadosCentavos)}. No se incluyen en los
                  totales de ventas/cobros nuevos.
                </p>
              </div>
            </div>
          </Card>
        </section>
      ) : null}

      <section className="mt-5 space-y-2 px-5">
        <Link
          href={`/api/export?mes=${mes}`}
          className={buttonStyles({ variant: "outline", size: "lg", className: "w-full bg-card" })}
        >
          <FileSpreadsheet className="h-4 w-4" />
          Exportar este mes a Excel
        </Link>
        <Link
          href="/api/export?todo=1"
          className={buttonStyles({ variant: "ghost", size: "md", className: "w-full" })}
        >
          <Download className="h-4 w-4" />
          Descargar respaldo completo
        </Link>
      </section>
    </main>
  );
}
