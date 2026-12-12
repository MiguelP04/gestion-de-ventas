"use client";

import { useActionState, useRef, useState } from "react";
import { Delete, LockKeyhole, Loader2 } from "lucide-react";
import { loginAction, type LoginState } from "@/lib/actions/auth";
import { buttonStyles } from "./ui/button";
import { cn } from "@/lib/utils";

const teclas = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "borrar"];

export function LoginForm() {
  const [pin, setPin] = useState("");
  const [state, formAction, pending] = useActionState(loginAction, {} as LoginState);
  const inputRef = useRef<HTMLInputElement>(null);

  const enfocar = () => {
    inputRef.current?.focus();
  };

  const agregar = (digito: string) => {
    if (pending) return;
    setPin((actual) => (actual.length >= 4 ? actual : actual + digito));
    enfocar();
  };

  const borrar = () => {
    if (pending) return;
    setPin((actual) => actual.slice(0, -1));
    enfocar();
  };

  const manejarCambio = (valor: string) => {
    if (pending) return;
    setPin(valor.replace(/\D/g, "").slice(0, 4));
  };

  return (
    <form action={formAction} className="w-full max-w-sm">
      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Gestión de Ventas</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ingresa tu PIN para continuar</p>
      </div>

      <div className="relative mb-6">
        <input
          ref={inputRef}
          type="text"
          name="pin"
          value={pin}
          onChange={(event) => manejarCambio(event.target.value)}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={4}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          aria-label="PIN de 4 dígitos"
          disabled={pending}
          className="absolute inset-0 z-10 h-full w-full cursor-pointer rounded-2xl bg-transparent text-transparent caret-transparent opacity-0 outline-none"
        />
        <div aria-hidden="true" className="flex justify-center gap-3">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              className={cn(
                "flex h-14 w-12 items-center justify-center rounded-2xl border bg-card text-2xl font-bold text-foreground shadow-sm transition",
                pin.length > index ? "border-primary bg-primary-soft/50" : "border-border",
                state.error && "border-danger/40",
              )}
            >
              {pin.length > index ? "•" : ""}
            </div>
          ))}
        </div>
      </div>

      {state.error ? (
        <p role="alert" className="mb-4 rounded-2xl bg-danger-soft px-4 py-3 text-center text-sm font-medium text-danger">
          {state.error}
        </p>
      ) : null}

      <div className="grid grid-cols-3 gap-2.5">
        {teclas.map((tecla, index) => {
          if (tecla === "") {
            return <div key={`vacio-${index}`} />;
          }

          if (tecla === "borrar") {
            return (
              <button
                key="borrar"
                type="button"
                onClick={borrar}
                disabled={pending || pin.length === 0}
                className="flex h-14 items-center justify-center rounded-2xl text-muted-foreground transition hover:bg-muted active:bg-stone-200 disabled:opacity-30"
                aria-label="Borrar último dígito"
              >
                <Delete className="h-5 w-5" />
              </button>
            );
          }

          return (
            <button
              key={tecla}
              type="button"
              onClick={() => agregar(tecla)}
              disabled={pending || pin.length >= 4}
              className="flex h-14 items-center justify-center rounded-2xl border border-border bg-card text-xl font-semibold shadow-sm transition hover:bg-muted active:scale-[0.98] active:bg-stone-200 disabled:opacity-40"
            >
              {tecla}
            </button>
          );
        })}
      </div>

      <button
        type="submit"
        disabled={pending || pin.length !== 4}
        className={buttonStyles({
          variant: "primary",
          size: "lg",
          className: "mt-5 w-full",
        })}
      >
        {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
        {pending ? "Entrando..." : "Entrar"}
      </button>

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Si olvidaste el PIN, pídele a Miguel que lo restablezca.
      </p>
    </form>
  );
}
