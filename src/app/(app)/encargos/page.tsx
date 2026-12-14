import Link from "next/link";
import { ChevronRight, Plus, Search, ShoppingBag, X } from "lucide-react";
import { EstadoEncargo } from "@prisma/client";
import { getEncargos, getEncargosPorEstado, esEstadoEncargo } from "@/lib/queries";
import { ENCARGO_ESTADO_BADGE, ENCARGO_ESTADO_LABEL, ENCARGO_ESTADOS_TABS } from "@/lib/encargos";
import { formatDateDisplay } from "@/lib/dates";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

type FiltroEstado = EstadoEncargo | "TODOS";

export default async function EncargosPage({
  searchParams,
}: {
  searchParams: Promise<{ estado?: string; q?: string; ok?: string }>;
}) {
  const params = await searchParams;
  const q = params.q?.trim() ?? "";

  const estado: FiltroEstado =
    params.estado === "TODOS"
      ? "TODOS"
      : params.estado && esEstadoEncargo(params.estado)
        ? params.estado
        : EstadoEncargo.PENDIENTE;

  const [encargos, conteos] = await Promise.all([
    getEncargos({ estado, q }),
    getEncargosPorEstado(),
  ]);

  const total = Object.values(conteos).reduce((sum, valor) => sum + valor, 0);
  const activos = conteos.PENDIENTE + conteos.COMPRADO;
  const totalFiltro =
    estado === "TODOS" ? total : conteos[estado];

  const tabHref = (nuevoEstado: FiltroEstado) => {
    const search = new URLSearchParams();
    if (nuevoEstado !== EstadoEncargo.PENDIENTE) search.set("estado", nuevoEstado);
    if (q) search.set("q", q);
    return `/encargos${search.toString() ? `?${search.toString()}` : ""}`;
  };

  return (
    <main className="animate-in">
      <PageHeader
        title="Encargos"
        subtitle={`${activos} ${activos === 1 ? "activo" : "activos"} · ${total} en total`}
        action={
          <Link
            href="/encargos/nuevo"
            className={buttonStyles({ variant: "outline", size: "icon" })}
            aria-label="Nuevo encargo"
          >
            <Plus className="h-4 w-4" />
          </Link>
        }
      />

      {params.ok === "eliminado" ? (
        <div className="mx-5 mb-3 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
          Encargo eliminado.
        </div>
      ) : null}

      <div className="px-5">
        <form action="/encargos" method="get" className="relative">
          {estado !== EstadoEncargo.PENDIENTE ? (
            <input type="hidden" name="estado" value={estado} />
          ) : null}
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Buscar por clienta o artículo..."
            className="pl-10 pr-10"
            autoComplete="off"
          />
          {q ? (
            <Link
              href={tabHref(estado)}
              className="absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-muted text-muted-foreground"
              aria-label="Limpiar búsqueda"
            >
              <X className="h-3.5 w-3.5" />
            </Link>
          ) : null}
        </form>

        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
          {ENCARGO_ESTADOS_TABS.map((tab) => {
            const cantidad =
              tab.valor === "TODOS" ? total : conteos[tab.valor];
            return (
              <Link
                key={tab.valor}
                href={tabHref(tab.valor)}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition",
                  estado === tab.valor
                    ? "bg-primary text-primary-foreground"
                    : "border border-border bg-card text-muted-foreground",
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[10px] tabular",
                    estado === tab.valor
                      ? "bg-white/20 text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  {cantidad}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      <div className="mt-4 px-5">
        {encargos.length > 0 ? (
          <Card className="divide-y divide-border overflow-hidden p-0">
            {encargos.map((encargo) => (
              <Link
                key={encargo.id}
                href={`/encargos/${encargo.id}`}
                className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-muted/60"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <ShoppingBag className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{encargo.cliente.nombre}</p>
                      <p className="mt-0.5 line-clamp-2 text-sm text-foreground">
                        {encargo.descripcion}
                      </p>
                    </div>
                    <Badge variant={ENCARGO_ESTADO_BADGE[encargo.estado]} className="shrink-0">
                      {ENCARGO_ESTADO_LABEL[encargo.estado]}
                    </Badge>
                  </div>
                  <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <span>{formatDateDisplay(encargo.fecha)}</span>
                    <span>·</span>
                    <span>
                      {encargo.cantidad} {encargo.cantidad === 1 ? "unidad" : "unidades"}
                    </span>
                  </div>
                  {encargo.nota ? (
                    <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                      {encargo.nota}
                    </p>
                  ) : null}
                </div>
                <ChevronRight className="mt-2 h-4 w-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </Card>
        ) : (
          <Card className="p-0">
            <EmptyState
              icon={<ShoppingBag className="h-5 w-5" />}
              title={q ? "No se encontraron encargos" : "No hay encargos aquí"}
              description={
                q
                  ? "Prueba con otro nombre o artículo."
                  : estado === EstadoEncargo.PENDIENTE
                    ? "Anota lo que las clientas piden, aunque todavía no lo compren."
                    : "No hay encargos con este estado."
              }
              action={
                q ? (
                  <Link
                    href={tabHref(estado)}
                    className={buttonStyles({ variant: "outline", size: "md" })}
                  >
                    Ver todos
                  </Link>
                ) : (
                  <Link href="/encargos/nuevo" className={buttonStyles({ size: "md" })}>
                    Nuevo encargo
                  </Link>
                )
              }
            />
          </Card>
        )}
      </div>

      {encargos.length > 0 ? (
        <div className="mt-5 px-5">
          <Link
            href="/encargos/nuevo"
            className={buttonStyles({ size: "lg", className: "w-full" })}
          >
            <Plus className="h-5 w-5" />
            Nuevo encargo
          </Link>
        </div>
      ) : null}

      <p className="px-5 pt-4 text-center text-xs text-muted-foreground">
        {totalFiltro} {totalFiltro === 1 ? "encargo" : "encargos"} en esta vista
      </p>
    </main>
  );
}
