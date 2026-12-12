import Link from "next/link";
import { Plus, Search, UserPlus, Users, X } from "lucide-react";
import { getClientesConSaldo, filtrarClientes } from "@/lib/queries";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { ClienteListItem } from "@/components/cliente-list-item";
import { PageHeader } from "@/components/page-header";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ClientesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; filtro?: string; ok?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";
  const filtro = params.filtro === "deuda" ? "deuda" : "todas";

  const todos = await getClientesConSaldo();
  const filtrados = filtrarClientes(todos, q);
  const visibles = filtro === "deuda" ? filtrados.filter((cliente) => cliente.saldoCentavos > 0) : filtrados;
  const totalDeuda = todos
    .filter((cliente) => cliente.saldoCentavos > 0)
    .reduce((sum, cliente) => sum + cliente.saldoCentavos, 0);

  const tabHref = (nuevoFiltro: string) => {
    const search = new URLSearchParams();
    if (q) search.set("q", q);
    if (nuevoFiltro === "deuda") search.set("filtro", "deuda");
    return `/clientes${search.toString() ? `?${search.toString()}` : ""}`;
  };

  return (
    <main className="animate-in">
      <PageHeader
        title="Clientes"
        subtitle={`${todos.length} en total · ${formatDeuda(totalDeuda)} por cobrar`}
        action={
          <Link
            href="/clientes/nuevo"
            className={buttonStyles({ variant: "outline", size: "icon" })}
            aria-label="Agregar clienta"
          >
            <UserPlus className="h-4 w-4" />
          </Link>
        }
      />

      {params.ok === "eliminada" ? (
        <div className="mx-5 mb-3 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
          Clienta eliminada.
        </div>
      ) : null}

      <div className="px-5">
        <form action="/clientes" method="get" className="relative">
          {filtro === "deuda" ? <input type="hidden" name="filtro" value="deuda" /> : null}
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Buscar por nombre o teléfono..."
            className="pl-10 pr-10"
            autoComplete="off"
          />
          {q ? (
            <Link
              href={filtro === "deuda" ? "/clientes?filtro=deuda" : "/clientes"}
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </form>

        <div className="mt-3 flex gap-2">
          <Link
            href={tabHref("todas")}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition",
              filtro === "todas"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground",
            )}
          >
            Todas
          </Link>
          <Link
            href={tabHref("deuda")}
            className={cn(
              "rounded-full px-3 py-1.5 text-xs font-semibold transition",
              filtro === "deuda"
                ? "bg-primary text-primary-foreground"
                : "border border-border bg-card text-muted-foreground",
            )}
          >
            Con saldo
          </Link>
        </div>
      </div>

      <div className="mt-4 px-5">
        {visibles.length > 0 ? (
          <Card className="divide-y divide-border overflow-hidden p-0">
            {visibles.map((cliente) => (
              <ClienteListItem key={cliente.id} cliente={cliente} />
            ))}
          </Card>
        ) : todos.length === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="Aún no hay clientas"
              description="Puedes importar las deudas del papel o registrar tu primera venta."
              action={
                <div className="flex flex-col gap-2">
                  <Link href="/importar" className={buttonStyles({ size: "md" })}>
                    Importar deudas
                  </Link>
                  <Link
                    href="/ventas/nueva"
                    className={buttonStyles({ variant: "outline", size: "md" })}
                  >
                    Nueva venta
                  </Link>
                </div>
              }
            />
          </Card>
        ) : (
          <Card className="p-0">
            <EmptyState
              icon={<Search className="h-5 w-5" />}
              title={q ? "No se encontraron clientas" : "No hay clientas con saldo"}
              description={
                q
                  ? "Prueba con otro nombre o teléfono."
                  : "Todas las clientas están al día."
              }
              action={
                q ? (
                  <Link
                    href={filtro === "deuda" ? "/clientes?filtro=deuda" : "/clientes"}
                    className={buttonStyles({ variant: "outline", size: "md" })}
                  >
                    Ver todas
                  </Link>
                ) : null
              }
            />
          </Card>
        )}
      </div>

      <div className="mt-5 px-5">
        <Link
          href="/ventas/nueva"
          className={buttonStyles({ size: "lg", className: "w-full" })}
        >
          <Plus className="h-5 w-5" />
          Registrar nueva venta
        </Link>
      </div>
    </main>
  );
}

function formatDeuda(cents: number): string {
  return new Intl.NumberFormat("es-VE", {
    style: "currency",
    currency: "USD",
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 2,
  }).format(cents / 100);
}
