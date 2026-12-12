import Link from "next/link";
import { notFound } from "next/navigation";
import {
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  ReceiptText,
  Trash2,
  Wallet,
} from "lucide-react";
import { getClienteDetalle } from "@/lib/queries";
import { formatDateDisplay } from "@/lib/dates";
import { formatMoney } from "@/lib/money";
import { formatPhoneDisplay } from "@/lib/utils";
import { whatsappLink, telefonoParaLlamar } from "@/lib/phone";
import { buttonStyles } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { PageHeader } from "@/components/page-header";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { anularAbonoAction, anularVentaAction } from "@/lib/actions/movimientos";
import { eliminarClienteAction, eliminarClienteDefinitivoAction } from "@/lib/actions/clientes";

export const dynamic = "force-dynamic";

const MENSAJES: Record<string, string> = {
  venta: "Venta registrada correctamente.",
  abono: "Abono registrado correctamente.",
  anulada: "Venta anulada.",
  anulado: "Abono anulado.",
  editada: "Clienta actualizada.",
  cliente: "Clienta creada.",
};

export default async function ClienteDetallePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ ok?: string; error?: string }>;
}) {
  const { id } = await params;
  const query = await searchParams;
  const cliente = await getClienteDetalle(id);

  if (!cliente) notFound();

  const mensaje = query.ok ? MENSAJES[query.ok] : null;
  const saldo = cliente.saldoCentavos;
  const alDia = saldo === 0;
  const aFavor = saldo < 0;
  const mensajeWhatsApp = `Hola ${cliente.nombre}, te recuerdo tu saldo pendiente de ${formatMoney(Math.abs(saldo))}. ¡Gracias!`;
  const wa = whatsappLink(cliente.telefono, mensajeWhatsApp);
  const tel = telefonoParaLlamar(cliente.telefono);
  const ventasActivas = cliente.movimientos.filter((m) => m.tipo === "venta").length;
  const abonosActivos = cliente.movimientos.filter((m) => m.tipo === "abono").length;
  const resumenMovimientos = [
    `${ventasActivas} ${ventasActivas === 1 ? "venta" : "ventas"}`,
    `${abonosActivos} ${abonosActivos === 1 ? "abono" : "abonos"}`,
  ].join(" y ");

  return (
    <main className="animate-in">
      <PageHeader
        title={cliente.nombre}
        subtitle={formatPhoneDisplay(cliente.telefono)}
        backHref="/clientes"
        action={
          <Link
            href={`/clientes/${cliente.id}/editar`}
            className={buttonStyles({ variant: "outline", size: "icon" })}
            aria-label="Editar clienta"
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

      {query.error === "con-movimientos" ? (
        <div className="mx-5 mb-3 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          No se puede eliminar: la clienta tiene ventas o abonos registrados.
        </div>
      ) : null}

      <section className="px-5">
        <Card className="p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {aFavor ? "Saldo a favor" : alDia ? "Estado" : "Saldo pendiente"}
              </p>
              <p
                className={`mt-1 text-3xl font-bold tracking-tight tabular ${
                  aFavor ? "text-warning" : alDia ? "text-success" : "text-foreground"
                }`}
              >
                {alDia ? "Al día" : formatMoney(Math.abs(saldo))}
              </p>
            </div>
            <Badge variant={aFavor ? "warning" : alDia ? "success" : "danger"}>
              {aFavor ? "A favor" : alDia ? "Sin deuda" : "Pendiente"}
            </Badge>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-muted/60 p-3">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Total vendido</p>
              <p className="text-sm font-semibold tabular">{formatMoney(cliente.totalVentasCentavos)}</p>
            </div>
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Total abonado</p>
              <p className="text-sm font-semibold tabular">{formatMoney(cliente.totalAbonosCentavos)}</p>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <Link
              href={`/abonos/nuevo?cliente=${cliente.id}`}
              className={buttonStyles({ size: "md", className: "flex-1" })}
            >
              <Wallet className="h-4 w-4" />
              Abonar
            </Link>
            <Link
              href={`/ventas/nueva?cliente=${cliente.id}`}
              className={buttonStyles({ variant: "outline", size: "md", className: "flex-1" })}
            >
              <Plus className="h-4 w-4" />
              Venta
            </Link>
          </div>

          <div className="mt-2 flex gap-2">
            {wa ? (
              <a
                href={wa}
                target="_blank"
                rel="noreferrer"
                className={buttonStyles({ variant: "secondary", size: "md", className: "flex-1" })}
              >
                <MessageCircle className="h-4 w-4" />
                Recordar por WhatsApp
              </a>
            ) : (
              <div className="flex flex-1 items-center justify-center rounded-2xl bg-muted px-3 py-2.5 text-xs text-muted-foreground">
                Sin teléfono para WhatsApp
              </div>
            )}
            {tel ? (
              <a
                href={tel}
                className={buttonStyles({ variant: "secondary", size: "icon" })}
                aria-label="Llamar"
              >
                <Phone className="h-4 w-4" />
              </a>
            ) : null}
          </div>
        </Card>

        {cliente.notas ? (
          <Card className="mt-3 bg-warning-soft/40 p-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-warning">Notas</p>
            <p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{cliente.notas}</p>
          </Card>
        ) : null}
      </section>

      <section className="mt-5 px-5">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-semibold">Movimientos</h2>
          <span className="text-xs text-muted-foreground">
            {cliente.movimientos.length} {cliente.movimientos.length === 1 ? "registro" : "registros"}
          </span>
        </div>

        {cliente.movimientos.length > 0 ? (
          <Card className="divide-y divide-border overflow-hidden p-0">
            {cliente.movimientos.map((movimiento) => {
              const esVenta = movimiento.tipo === "venta";
              return (
                <div key={`${movimiento.tipo}-${movimiento.id}`} className="px-4 py-3">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                        esVenta ? "bg-muted text-foreground" : "bg-success-soft text-success"
                      }`}
                    >
                      {esVenta ? <ReceiptText className="h-4 w-4" /> : <Wallet className="h-4 w-4" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {esVenta ? movimiento.descripcion : movimiento.descripcion}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {formatDateDisplay(movimiento.fecha)}
                            {movimiento.metodo ? ` · ${movimiento.metodo}` : ""}
                          </p>
                        </div>
                        <p
                          className={`shrink-0 text-sm font-bold tabular ${
                            esVenta ? "text-foreground" : "text-success"
                          }`}
                        >
                          {esVenta ? "+" : "−"} {formatMoney(movimiento.montoCentavos)}
                        </p>
                      </div>
                      <div className="mt-1 flex items-center gap-2">
                        {movimiento.importada ? (
                          <Badge variant="outline" className="px-1.5 py-0.5 text-[10px]">
                            Importado
                          </Badge>
                        ) : null}
                        <form
                          action={esVenta ? anularVentaAction : anularAbonoAction}
                          className="ml-auto"
                        >
                          <input type="hidden" name="id" value={movimiento.id} />
                          <input type="hidden" name="clienteId" value={cliente.id} />
                          <ConfirmButton
                            message={
                              esVenta
                                ? "¿Anular esta venta? Dejará de contar para el saldo."
                                : "¿Anular este abono? Dejará de contar para el saldo."
                            }
                            variant="ghost"
                            size="sm"
                            className="h-7 px-2 text-[11px] text-danger hover:bg-danger-soft"
                          >
                            Anular
                          </ConfirmButton>
                        </form>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </Card>
        ) : (
          <Card className="p-0">
            <EmptyState
              icon={<ReceiptText className="h-5 w-5" />}
              title="Sin movimientos"
              description="Registra una venta o un abono para empezar."
              action={
                <Link
                  href={`/ventas/nueva?cliente=${cliente.id}`}
                  className={buttonStyles({ size: "md" })}
                >
                  Registrar venta
                </Link>
              }
            />
          </Card>
        )}
      </section>

      <section className="mt-5 px-5">
        {cliente.movimientos.length === 0 ? (
          <form action={eliminarClienteAction}>
            <input type="hidden" name="id" value={cliente.id} />
            <ConfirmButton
              message="¿Eliminar esta clienta? Esta acción no se puede deshacer."
              variant="ghost"
              size="md"
              className="w-full text-danger hover:bg-danger-soft"
            >
              <Trash2 className="h-4 w-4" />
              Eliminar clienta
            </ConfirmButton>
          </form>
        ) : (
          <Card className="border-danger/30 bg-danger-soft/30 p-4">
            <p className="text-sm font-semibold text-danger">Eliminar definitivamente</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Se borrará la clienta junto con {resumenMovimientos}. Esta acción no se puede
              deshacer.
            </p>
            <form action={eliminarClienteDefinitivoAction} className="mt-3">
              <input type="hidden" name="id" value={cliente.id} />
              <ConfirmButton
                message={`¿Eliminar definitivamente a ${cliente.nombre} junto con ${resumenMovimientos}? Esta acción no se puede deshacer.`}
                variant="danger"
                size="md"
                className="w-full"
              >
                <Trash2 className="h-4 w-4" />
                Eliminar definitivamente
              </ConfirmButton>
            </form>
          </Card>
        )}
      </section>
    </main>
  );
}
