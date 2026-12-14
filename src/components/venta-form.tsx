"use client";

import { useActionState, useMemo, useState } from "react";
import { ArrowRight, ReceiptText } from "lucide-react";
import { crearVentaAction, type MovimientoFormState } from "@/lib/actions/movimientos";
import { formatMoney, parseMoneyToCents } from "@/lib/money";
import { METODOS_PAGO } from "@/lib/constants";
import { ClientePicker, type ClienteOpcion } from "./cliente-picker";
import { MoneyInput } from "./money-input";
import { Input, Label, Select, Textarea } from "./ui/input";
import { Card } from "./ui/card";
import { SubmitButton } from "./ui/submit-button";

export function VentaForm({
  clientes,
  defaultClienteId,
  defaultDescripcion,
  encargoId,
  hoy,
}: {
  clientes: ClienteOpcion[];
  defaultClienteId?: string;
  defaultDescripcion?: string;
  encargoId?: string;
  hoy: string;
}) {
  const [state, formAction] = useActionState(crearVentaAction, {} as MovimientoFormState);
  const [monto, setMonto] = useState("");
  const [abono, setAbono] = useState("");

  const montoCentavos = useMemo(() => parseMoneyToCents(monto) ?? 0, [monto]);
  const abonoCentavos = useMemo(() => parseMoneyToCents(abono) ?? 0, [abono]);
  const quedaCentavos = Math.max(0, montoCentavos - abonoCentavos);
  const mostrarMetodo = abonoCentavos > 0;

  return (
    <form action={formAction} className="space-y-4">
      {encargoId ? <input type="hidden" name="encargoId" value={encargoId} /> : null}
      {state.error ? (
        <div className="rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {state.error}
        </div>
      ) : null}

      <Card className="space-y-4">
        <div>
          <Label>Clienta</Label>
          <ClientePicker clientes={clientes} defaultClienteId={defaultClienteId} />
        </div>

        <div>
          <Label htmlFor="descripcion">¿Qué se llevó?</Label>
          <Textarea
            id="descripcion"
            name="descripcion"
            placeholder="Ej: Blusa azul talla M, pantalón negro..."
            rows={2}
            defaultValue={defaultDescripcion}
            required
          />
        </div>

        <div>
          <Label htmlFor="monto">Precio total</Label>
          <MoneyInput
            name="monto"
            placeholder="0,00"
            required
            onValueChange={setMonto}
            autoFocus={Boolean(defaultClienteId)}
          />
        </div>

        <div>
          <Label htmlFor="fecha">Fecha</Label>
          <Input id="fecha" name="fecha" type="date" defaultValue={hoy} required />
        </div>

        <div className="rounded-2xl bg-muted/60 p-3">
          <Label htmlFor="abonoInicial">Abono inicial (opcional)</Label>
          <MoneyInput
            name="abonoInicial"
            placeholder="0,00"
            onValueChange={setAbono}
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Si no dejó abono, deja el campo vacío. El resto queda como deuda.
          </p>
        </div>

        {mostrarMetodo ? (
          <div>
            <Label htmlFor="metodo">Método del abono</Label>
            <Select id="metodo" name="metodo" defaultValue="Efectivo">
              {METODOS_PAGO.map((metodo) => (
                <option key={metodo} value={metodo}>
                  {metodo}
                </option>
              ))}
            </Select>
          </div>
        ) : null}
      </Card>

      <Card className="space-y-2 bg-primary-soft/40">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Total</span>
          <span className="font-semibold tabular">{formatMoney(montoCentavos)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Abono inicial</span>
          <span className="font-semibold tabular text-success">− {formatMoney(abonoCentavos)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-primary/10 pt-2 text-base">
          <span className="font-medium">Queda debiendo</span>
          <span className="font-bold tabular">{formatMoney(quedaCentavos)}</span>
        </div>
      </Card>

      <SubmitButton className="w-full" pendingText="Guardando venta...">
        <ReceiptText className="h-4 w-4" />
        Guardar venta
        <ArrowRight className="h-4 w-4" />
      </SubmitButton>
    </form>
  );
}
