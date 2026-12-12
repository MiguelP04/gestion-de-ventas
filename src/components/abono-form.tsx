"use client";

import { useActionState, useMemo, useState } from "react";
import { CheckCircle2, Wallet } from "lucide-react";
import { crearAbonoAction, type MovimientoFormState } from "@/lib/actions/movimientos";
import { formatCentsForInput, formatMoney, parseMoneyToCents } from "@/lib/money";
import { METODOS_PAGO } from "@/lib/constants";
import { ClientePicker, type ClienteOpcion } from "./cliente-picker";
import { MoneyInput } from "./money-input";
import { Input, Label, Select, Textarea } from "./ui/input";
import { Card } from "./ui/card";
import { SubmitButton } from "./ui/submit-button";
import { buttonStyles } from "./ui/button";

export function AbonoForm({
  clientes,
  defaultClienteId,
  hoy,
}: {
  clientes: ClienteOpcion[];
  defaultClienteId?: string;
  hoy: string;
}) {
  const [state, formAction] = useActionState(crearAbonoAction, {} as MovimientoFormState);
  const [selected, setSelected] = useState<ClienteOpcion | null>(
    defaultClienteId ? clientes.find((cliente) => cliente.id === defaultClienteId) ?? null : null,
  );
  const [monto, setMonto] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [metodo, setMetodo] = useState("Efectivo");

  const saldoCentavos = selected?.saldoCentavos ?? 0;
  const montoCentavos = useMemo(() => parseMoneyToCents(monto) ?? 0, [monto]);
  const nuevoSaldo = Math.max(0, saldoCentavos - montoCentavos);
  const excede = montoCentavos > saldoCentavos;

  const pagarTodo = () => {
    if (!selected) return;
    setMonto(formatCentsForInput(saldoCentavos));
    setResetKey((key) => key + 1);
  };

  return (
    <form action={formAction} className="space-y-4">
      {state.error ? (
        <div className="rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {state.error}
        </div>
      ) : null}

      <Card className="space-y-4">
        <div>
          <Label>Clienta</Label>
          <ClientePicker
            clientes={clientes}
            defaultClienteId={defaultClienteId}
            mostrarSaldo
            permitirNuevo={false}
            onClienteChange={setSelected}
          />
        </div>

        {selected ? (
          <div className="flex items-center justify-between rounded-2xl bg-primary-soft/40 px-4 py-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Saldo actual
              </p>
              <p className="text-xl font-bold tabular">{formatMoney(saldoCentavos)}</p>
            </div>
            <button
              type="button"
              onClick={pagarTodo}
              className={buttonStyles({ variant: "outline", size: "sm", className: "bg-card" })}
            >
              Pagar todo
            </button>
          </div>
        ) : null}

        <div>
          <Label htmlFor="monto">Monto del abono</Label>
          <MoneyInput
            key={`${selected?.id ?? "sin"}-${resetKey}`}
            name="monto"
            placeholder="0,00"
            required
            defaultValueCents={resetKey > 0 ? saldoCentavos : undefined}
            onValueChange={setMonto}
          />
          {excede ? (
            <p className="mt-1.5 text-xs font-medium text-danger">
              El abono supera el saldo pendiente.
            </p>
          ) : selected && montoCentavos > 0 ? (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Después del abono quedarán {formatMoney(nuevoSaldo)}.
            </p>
          ) : null}
        </div>

        <div>
          <Label htmlFor="fecha">Fecha del abono</Label>
          <Input id="fecha" name="fecha" type="date" defaultValue={hoy} required />
        </div>

        <div>
          <Label htmlFor="metodo">Método</Label>
          <Select
            id="metodo"
            name="metodo"
            value={metodo}
            onChange={(event) => setMetodo(event.target.value)}
          >
            {METODOS_PAGO.map((metodoPago) => (
              <option key={metodoPago} value={metodoPago}>
                {metodoPago}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="nota">Nota (opcional)</Label>
          <Textarea
            id="nota"
            name="nota"
            placeholder="Ej: abono de la quincena..."
            rows={2}
          />
        </div>
      </Card>

      <Card className="space-y-2 bg-success-soft/40">
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Saldo actual</span>
          <span className="font-semibold tabular">{formatMoney(saldoCentavos)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">Abono</span>
          <span className="font-semibold tabular text-success">− {formatMoney(montoCentavos)}</span>
        </div>
        <div className="flex items-center justify-between border-t border-success/10 pt-2 text-base">
          <span className="font-medium">Nuevo saldo</span>
          <span className="font-bold tabular">{formatMoney(nuevoSaldo)}</span>
        </div>
      </Card>

      <SubmitButton className="w-full" pendingText="Registrando abono...">
        <Wallet className="h-4 w-4" />
        Guardar abono
        <CheckCircle2 className="h-4 w-4" />
      </SubmitButton>
    </form>
  );
}
