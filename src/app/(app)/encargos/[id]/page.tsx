import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  CalendarDays,
  Check,
  Pencil,
  RotateCcw,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
import { EstadoEncargo } from "@prisma/client";
import { getEncargoDetalle } from "@/lib/queries";
import { ENCARGO_ESTADO_BADGE, ENCARGO_ESTADO_LABEL } from "@/lib/encargos";
import { formatDateDisplay, formatTimestamp } from "@/lib/dates";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/page-header";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  cambiarEstadoEncargoAction,
  eliminarEncargoAction,
} from "@/lib/actions/encargos";

export const dynamic = "force-dynamic";

const MENSAJES: Record<string, string> = {
  creado: "Encargo anotado correctamente.",
  actualizado: "Encargo actualizado.",
  pendiente: "El encargo volvió a estar pendiente.",
  comprado: "Marcado como comprado.",
  entregado: "Marcado como entregado.",
  cancelado: "Encargo cancelado.",
  venta: "Venta registrada. El encargo quedó entregado y vinculado.",
};

export default async function EncargoDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const encargo = await getEncargoDetalle(id);

  if (!encargo) notFound();

  const mensaje = query.ok ? MENSAJES[query.ok] : null;
  const descripcionVenta =
    encargo.cantidad > 1
      ? `${encargo.cantidad} x ${encargo.descripcion}`
      : encargo.descripcion;

  const ventaHref = `/ventas/nueva?${new URLSearchParams({
    cliente: encargo.clienteId,
    descripcion: descripcionVenta,
    encargo: encargo.id,
  }).toString()}`;

  return (
    <main className="animate-in">
      <PageHeader
        title={encargo.cliente.nombre}
        subtitle={`Encargo del ${formatDateDisplay(encargo.fecha)}`}
        backHref="/encargos"
        action={
          <Link
            href={`/encargos/${encargo.id}/editar`}
            className={buttonStyles({ variant: "outline", size: "icon" })}
            aria-label="Editar encargo"
          >
            <Pencil className="h-4 w-4" />
          </Link>
        }
      />

      {mensaje ? (
        <div className="mx-5 mb-3 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
          {mensaje}
        </div>
      ) : null}

      {query.error === "con-venta" ? (
        <div className="mx-5 mb-3 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          Este encargo tiene una venta registrada. No se puede cancelar ni reabrir.
        </div>
      ) : null}

      <section className="px-5">
        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary">
              <ShoppingBag className="h-5 w-5" />
            </div>
            <Badge variant={ENCARGO_ESTADO_BADGE[encargo.estado]}>
              {ENCARGO_ESTADO_LABEL[encargo.estado]}
            </Badge>
          </div>

          <p className="mt-3 text-xl font-bold leading-snug tracking-tight">
            {encargo.descripcion}
          </p>

          <div className="mt-3 grid grid-cols-2 gap-3 rounded-2xl bg-muted/60 p-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Cantidad</p>
              <p className="text-sm font-semibold tabular">
                {encargo.cantidad} {encargo.cantidad === 1 ? "unidad" : "unidades"}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Fecha</p>
              <p className="text-sm font-semibold">{formatDateDisplay(encargo.fecha)}</p>
            </div>
          </div>

          {encargo.nota ? (
            <div className="mt-3 rounded-2xl bg-warning-soft/40 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-warning">
                Nota
              </p>
              <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{encargo.nota}</p>
            </div>
          ) : null}

          <Link
            href={`/clientes/${encargo.cliente.id}`}
            className="mt-3 flex items-center justify-between rounded-2xl border border-border px-3 py-2.5 text-sm hover:bg-muted/60"
          >
            <span className="font-medium">{encargo.cliente.nombre}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              Ver clienta
              <ArrowRight className="h-3.5 w-3.5" />
            </span>
          </Link>

          <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            Anotado el {formatTimestamp(encargo.creadoEn)}
          </p>
        </Card>
      </section>

      {encargo.ventaId ? (
        <section className="mt-3 px-5">
          <Card className="border-success/30 bg-success-soft/30 p-4">
            <div className="flex items-center gap-2 text-success">
              <Check className="h-4 w-4" />
              <p className="text-sm font-semibold">Venta registrada</p>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">
              Este encargo ya se convirtió en venta y quedó entregado.
            </p>
            <Link
              href={`/clientes/${encargo.clienteId}`}
              className={buttonStyles({ variant: "outline", size: "md", className: "mt-3 w-full" })}
            >
              Ver clienta y saldo
            </Link>
          </Card>
        </section>
      ) : (
        <section className="mt-3 space-y-3 px-5">
          {encargo.estado !== EstadoEncargo.CANCELADO ? (
            <Link href={ventaHref} className={buttonStyles({ size: "lg", className: "w-full" })}>
              <ShoppingBag className="h-5 w-5" />
              Registrar venta
            </Link>
          ) : null}

          <div className="grid grid-cols-2 gap-2">
            {encargo.estado === EstadoEncargo.PENDIENTE ? (
              <form action={cambiarEstadoEncargoAction} className="contents">
                <input type="hidden" name="id" value={encargo.id} />
                <input type="hidden" name="estado" value={EstadoEncargo.COMPRADO} />
                <SubmitButton
                  variant="secondary"
                  size="md"
                  className="w-full"
                  pendingText="Guardando..."
                >
                  <Check className="h-4 w-4" />
                  Marcar comprado
                </SubmitButton>
              </form>
            ) : null}

            {encargo.estado === EstadoEncargo.COMPRADO ? (
              <form action={cambiarEstadoEncargoAction} className="contents">
                <input type="hidden" name="id" value={encargo.id} />
                <input type="hidden" name="estado" value={EstadoEncargo.ENTREGADO} />
                <SubmitButton
                  variant="secondary"
                  size="md"
                  className="w-full"
                  pendingText="Guardando..."
                >
                  <Check className="h-4 w-4" />
                  Marcar entregado
                </SubmitButton>
              </form>
            ) : null}

            {encargo.estado === EstadoEncargo.ENTREGADO ? (
              <form action={cambiarEstadoEncargoAction} className="contents">
                <input type="hidden" name="id" value={encargo.id} />
                <input type="hidden" name="estado" value={EstadoEncargo.PENDIENTE} />
                <SubmitButton
                  variant="outline"
                  size="md"
                  className="w-full"
                  pendingText="Guardando..."
                >
                  <RotateCcw className="h-4 w-4" />
                  Reabrir
                </SubmitButton>
              </form>
            ) : null}

            {encargo.estado === EstadoEncargo.CANCELADO ? (
              <form action={cambiarEstadoEncargoAction} className="contents">
                <input type="hidden" name="id" value={encargo.id} />
                <input type="hidden" name="estado" value={EstadoEncargo.PENDIENTE} />
                <SubmitButton
                  variant="outline"
                  size="md"
                  className="w-full"
                  pendingText="Guardando..."
                >
                  <RotateCcw className="h-4 w-4" />
                  Reactivar
                </SubmitButton>
              </form>
            ) : null}

            {encargo.estado !== EstadoEncargo.CANCELADO ? (
              <form action={cambiarEstadoEncargoAction} className="contents">
                <input type="hidden" name="id" value={encargo.id} />
                <input type="hidden" name="estado" value={EstadoEncargo.CANCELADO} />
                <SubmitButton
                  variant="ghost"
                  size="md"
                  className="w-full text-danger hover:bg-danger-soft"
                  pendingText="Guardando..."
                >
                  <X className="h-4 w-4" />
                  Cancelar
                </SubmitButton>
              </form>
            ) : null}
          </div>
        </section>
      )}

      <section className="mt-5 px-5">
        <form action={eliminarEncargoAction}>
          <input type="hidden" name="id" value={encargo.id} />
          <ConfirmButton
            message={
              encargo.ventaId
                ? "¿Eliminar este encargo? La venta ya registrada se conserva."
                : "¿Eliminar este encargo? Esta acción no se puede deshacer."
            }
            variant="ghost"
            size="md"
            className="w-full text-danger hover:bg-danger-soft"
          >
            <Trash2 className="h-4 w-4" />
            Eliminar encargo
          </ConfirmButton>
        </form>
      </section>
    </main>
  );
}
