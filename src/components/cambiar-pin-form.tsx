"use client";

import { useActionState } from "react";
import { KeyRound } from "lucide-react";
import { cambiarPinAction, type PinState } from "@/lib/actions/auth";
import { Input, Label } from "./ui/input";
import { SubmitButton } from "./ui/submit-button";

export function CambiarPinForm() {
  const [state, formAction] = useActionState(cambiarPinAction, {} as PinState);

  return (
    <form action={formAction} className="space-y-3">
      {state.error ? (
        <div className="rounded-2xl bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
          {state.error}
        </div>
      ) : null}

      <div>
        <Label htmlFor="pinActual">PIN actual</Label>
        <Input
          id="pinActual"
          name="pinActual"
          type="password"
          inputMode="numeric"
          pattern="\d{4}"
          maxLength={4}
          placeholder="••••"
          required
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label htmlFor="pinNuevo">PIN nuevo</Label>
          <Input
            id="pinNuevo"
            name="pinNuevo"
            type="password"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            placeholder="••••"
            required
          />
        </div>
        <div>
          <Label htmlFor="pinConfirmar">Confirmar</Label>
          <Input
            id="pinConfirmar"
            name="pinConfirmar"
            type="password"
            inputMode="numeric"
            pattern="\d{4}"
            maxLength={4}
            placeholder="••••"
            required
          />
        </div>
      </div>

      <SubmitButton variant="outline" size="md" className="w-full" pendingText="Cambiando...">
        <KeyRound className="h-4 w-4" />
        Cambiar PIN
      </SubmitButton>
    </form>
  );
}
