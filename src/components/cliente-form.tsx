"use client";

import { useActionState } from "react";
import { actualizarClienteAction, crearClienteAction, type ClienteFormState } from "@/lib/actions/clientes";
import { Input, Label, Textarea, FieldHint } from "./ui/input";
import { SubmitButton } from "./ui/submit-button";
import { Card } from "./ui/card";

export function ClienteForm({
  modo,
  cliente,
}: {
  modo: "crear" | "editar";
  cliente?: {
    id: string;
    nombre: string;
    telefono: string | null;
    notas: string | null;
  };
}) {
  const action = modo === "crear" ? crearClienteAction : actualizarClienteAction;
  const [state, formAction] = useActionState(action, {} as ClienteFormState);

  return (
    <form action={formAction} className="space-y-4">
      {cliente ? <input type="hidden" name="id" value={cliente.id} /> : null}

      {state.error ? (
        <div className="rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {state.error}
        </div>
      ) : null}

      <Card className="space-y-4">
        <div>
          <Label htmlFor="nombre">Nombre</Label>
          <Input
            id="nombre"
            name="nombre"
            defaultValue={cliente?.nombre}
            placeholder="Ej: María Pérez"
            autoFocus
            required
          />
        </div>

        <div>
          <Label htmlFor="telefono">Teléfono (opcional)</Label>
          <Input
            id="telefono"
            name="telefono"
            defaultValue={cliente?.telefono ?? ""}
            placeholder="0414-1234567"
            inputMode="tel"
          />
          <FieldHint>Se usa para el botón de recordatorio por WhatsApp.</FieldHint>
        </div>

        <div>
          <Label htmlFor="notas">Notas (opcional)</Label>
          <Textarea
            id="notas"
            name="notas"
            defaultValue={cliente?.notas ?? ""}
            placeholder="Dirección, referencia, preferencias..."
            rows={3}
          />
        </div>
      </Card>

      <SubmitButton className="w-full" pendingText="Guardando...">
        {modo === "crear" ? "Crear clienta" : "Guardar cambios"}
      </SubmitButton>
    </form>
  );
}
