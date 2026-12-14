"use client";

import { useActionState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import type { EncargoFormState } from "@/lib/actions/encargos";
import { Card } from "./ui/card";
import { Input, Label, Textarea } from "./ui/input";
import { SubmitButton } from "./ui/submit-button";
import { ClientePicker, type ClienteOpcion } from "./cliente-picker";

export function EncargoForm({
  clientes,
  hoy,
  action,
  defaultValues,
  submitLabel,
}: {
  clientes: ClienteOpcion[];
  hoy: string;
  action: (prev: EncargoFormState, formData: FormData) => Promise<EncargoFormState>;
  defaultValues?: {
    id?: string;
    clienteId?: string;
    descripcion?: string;
    cantidad?: number;
    nota?: string | null;
    fecha?: string;
  };
  submitLabel: string;
}) {
  const [state, formAction] = useActionState(action, {} as EncargoFormState);

  return (
    <form action={formAction} className="space-y-4">
      {defaultValues?.id ? <input type="hidden" name="id" value={defaultValues.id} /> : null}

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
            defaultClienteId={defaultValues?.clienteId}
            permitirNuevo={false}
          />
          <p className="mt-1.5 text-xs text-muted-foreground">
            Solo clientas registradas. Si no aparece, créala primero en Clientes.
          </p>
        </div>

        <div>
          <Label htmlFor="descripcion">¿Qué pidió?</Label>
          <Textarea
            id="descripcion"
            name="descripcion"
            placeholder="Ej: Franela XL negra, pantalón talla 32..."
            rows={2}
            defaultValue={defaultValues?.descripcion}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label htmlFor="cantidad">Cantidad</Label>
            <Input
              id="cantidad"
              name="cantidad"
              type="number"
              inputMode="numeric"
              min={1}
              max={999}
              step={1}
              defaultValue={defaultValues?.cantidad ?? 1}
              className="tabular"
              required
            />
          </div>
          <div>
            <Label htmlFor="fecha">Fecha</Label>
            <Input
              id="fecha"
              name="fecha"
              type="date"
              defaultValue={defaultValues?.fecha ?? hoy}
              required
            />
          </div>
        </div>

        <div>
          <Label htmlFor="nota">Nota (opcional)</Label>
          <Textarea
            id="nota"
            name="nota"
            placeholder="Color exacto, proveedor, detalles..."
            rows={2}
            defaultValue={defaultValues?.nota ?? ""}
          />
        </div>
      </Card>

      <SubmitButton className="w-full" pendingText="Guardando encargo...">
        <ShoppingBag className="h-4 w-4" />
        {submitLabel}
        <ArrowRight className="h-4 w-4" />
      </SubmitButton>
    </form>
  );
}
