import Link from "next/link";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Plus,
  ReceiptText,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import { getDashboardData } from "@/lib/queries";
import { formatDateLong, todayDateOnly } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ClienteListItem } from "@/components/cliente-list-item";
import { Badge } from "@/components/ui/badge";

export const dynamic = "force-dynamic";

export default async function InicioPage() {
  const data = await getDashboardData();
  const hoy = todayDateOnly();

  return (
    <main className="animate-in">
      <header className="px-5 pb-4 pt-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Gestión de Ventas
        </p>
        <h1 className="mt-0.5 text-2xl font-bold tracking-tight">Hoy</h1>
        <p className="text-sm text-muted-foreground">{formatDateLong(hoy)}</p>
      </header>

      <section className="px-5">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 to-teal-900 p-5 text-white shadow-lg shadow-teal-900/20">
          <div className="absolute -right-8 -top-10 h-36 w-36 rounded-full bg-white/10" />
          <div className="absolute -bottom-16 -right-4 h-32 w-32 rounded-full bg-white/5" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-teal-100">Por cobrar</p>
              <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-semibold text-white">
                {data.clientesConDeuda} {data.clientesConDeuda === 1 ? "clienta" : "clientas"}
              </span>
            </div>
            <p className="mt-2 text-4xl font-bold tracking-tight tabular">
              {formatMoney(data.totalPorCobrarCentavos)}
            </p>
            <div className="mt-4 flex items-center gap-4 text-xs text-teal-100">
              <span className="flex items-center gap-1.5">
                <ArrowDownLeft className="h-3.5 w-3.5" />
                Hoy cobraste {formatMoney(data.abonosHoyCentavos)}
              </span>
              <span className="flex items-center gap-1.5">
                <ArrowUpRight className="h-3.5 w-3.5" />
                Hoy vendiste {formatMoney(data.ventasHoyCentavos)}
              </span>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-3 grid grid-cols-2 gap-3 px-5">
        <Card className="p-3.5">
          <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
            <Wallet className="h-3.5 w-3.5" />
            <p className="text-[11px] font-semibold uppercase tracking-wide">Cobrado mes</p>
          </div>
          <p className="text-lg font-bold tabular">{formatMoney(data.abonosMesCentavos)}</p>
          <p className="text-[11px] text-muted-foreground">
            {data.abonosMesCantidad} {data.abonosMesCantidad === 1 ? "abono" : "abonos"}
          </p>
        </Card>
        <Card className="p-3.5">
          <div className="mb-1 flex items-center gap-1.5 text-muted-foreground">
            <ReceiptText className="h-3.5 w-3.5" />
            <p className="text-[11px] font-semibold uppercase tracking-wide">Vendido mes</p>
          </div>
          <p className="text-lg font-bold tabular">{formatMoney(data.ventasMesCentavos)}</p>
          <p className="text-[11px] text-muted-foreground">
            {data.ventasMesCantidad} {data.ventasMesCantidad === 1 ? "venta" : "ventas"}
          </p>
        </Card>
      </section>

      <section className="mt-4 flex gap-2.5 px-5">
        <Link
          href="/ventas/nueva"
          className={buttonStyles({ size: "lg", className: "flex-1" })}
        >
          <Plus className="h-5 w-5" />
          Nueva venta
        </Link>
        <Link
          href="/abonos/nuevo"
          className={buttonStyles({
            variant: "outline",
            size: "lg",
            className: "flex-1 bg-card",
          })}
        >
          <Wallet className="h-5 w-5" />
          Abonar
        </Link>
      </section>

      {data.encargosPendientes > 0 ? (
        <section className="mt-3 px-5">
          <Link
            href="/encargos"
            className="flex items-center gap-3 rounded-3xl border border-border bg-card p-4 shadow-[0_1px_2px_rgba(28,25,23,0.04)] transition-colors hover:bg-muted/60"
          >
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-warning-soft text-warning">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">
                {data.encargosPendientes}{" "}
                {data.encargosPendientes === 1 ? "encargo pendiente" : "encargos pendientes"}
              </p>
              <p className="text-xs text-muted-foreground">
                Revisa lo que pidieron las clientas
              </p>
            </div>
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          </Link>
        </section>
      ) : null}

      <section className="mt-6 px-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Clientes con saldo</h2>
          <Link
            href="/clientes"
            className="flex items-center gap-0.5 text-xs font-semibold text-primary"
          >
            Ver todas
            <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {data.clientesConSaldo.length > 0 ? (
          <Card className="divide-y divide-border p-0">
            {data.clientesConSaldo.slice(0, 6).map((cliente) => (
              <ClienteListItem key={cliente.id} cliente={cliente} />
            ))}
          </Card>
        ) : data.totalClientes === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="Aún no hay clientas"
              description="Registra tu primera venta o importa las deudas que tienes en papel."
              action={
                <div className="flex flex-col gap-2">
                  <Link href="/importar" className={buttonStyles({ size: "md" })}>
                    Importar deudas del papel
                  </Link>
                  <Link
                    href="/ventas/nueva"
                    className={buttonStyles({ variant: "outline", size: "md" })}
                  >
                    Registrar primera venta
                  </Link>
                </div>
              }
            />
          </Card>
        ) : (
          <Card className="p-0">
            <EmptyState
              icon={<Wallet className="h-5 w-5" />}
              title="Todo cobrado"
              description="No hay saldos pendientes por ahora. ¡Buen trabajo!"
            />
          </Card>
        )}
      </section>

      {data.clientesConSaldo.length > 0 ? (
        <div className="mt-3 px-5">
          <Badge variant="outline" className="gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            Toca una clienta para ver su historial
          </Badge>
        </div>
      ) : null}
    </main>
  );
}
