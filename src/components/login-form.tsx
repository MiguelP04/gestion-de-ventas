"use client";

import { useEffect, useRef, useState, useActionState } from "react";
import { Delete, LockKeyhole, Loader2 } from "lucide-react";
import { loginAction, type LoginState } from "@/lib/actions/auth";
import { buttonStyles } from "./ui/button";
import { cn } from "@/lib/utils";

const teclas = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "borrar"];

export function LoginForm() {
  const [pin, setPin] = useState("");
  const [state, formAction, pending] = useActionState(loginAction, {} as LoginState);
  const formRef = useRef<HTMLFormElement>(null);
  // Evita que un mismo toque cuente dos veces (pointerdown + click).
  const ultimaEntrada = useRef(0);

  const registrarEntrada = () => {
    ultimaEntrada.current = Date.now();
  };

  const alHacerClick = (accion: () => void) => () => {
    if (Date.now() - ultimaEntrada.current < 600) return;
    accion();
  };

  const agregar = (digito: string) => {
    if (pending) return;
    setPin((actual) => (actual.length >= 4 ? actual : actual + digito));
  };

  const borrar = () => {
    if (pending) return;
    setPin((actual) => actual.slice(0, -1));
  };

  // Si el PIN fue incorrecto, se limpia para poder reintentar de inmediato.
  useEffect(() => {
    if (state.error) setPin("");
  }, [state]);

  // Teclado físico (computadora): sin input enfocable no se abre teclado en el teléfono.
  useEffect(() => {
    const manejarTeclado = (event: KeyboardEvent) => {
      if (pending || event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target instanceof HTMLElement ? event.target : null;
      if (target?.closest("input, textarea, select")) return;

      if (/^\d$/.test(event.key)) {
        setPin((actual) => (actual.length >= 4 ? actual : actual + event.key));
        return;
      }

      if (event.key === "Backspace") {
        setPin((actual) => actual.slice(0, -1));
        return;
      }

      if (event.key === "Enter") {
        if (target?.closest("button")) return;
        if (pin.length === 4) formRef.current?.requestSubmit();
      }
    };

    window.addEventListener("keydown", manejarTeclado);
    return () => window.removeEventListener("keydown", manejarTeclado);
  }, [pending, pin.length]);

  const alPresionar = (digito: string) => (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    registrarEntrada();
    agregar(digito);
  };

  const alTeclearBoton = (digito: string) => (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      registrarEntrada();
      agregar(digito);
    }
  };

  return (
    <form ref={formRef} action={formAction} autoComplete="off" className="w-full max-w-sm">
      <input type="hidden" name="pin" value={pin} />

      <div className="mb-8 flex flex-col items-center text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
          <LockKeyhole className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold tracking-tight">Gestión de Ventas</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ingresa tu PIN para continuar</p>
      </div>

      <div className="mb-6 flex justify-center gap-3" aria-label="PIN ingresado" role="status">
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
                onPointerDown={() => {
                  registrarEntrada();
                  borrar();
                }}
                onClick={alHacerClick(borrar)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    registrarEntrada();
                    borrar();
                  }
                }}
                disabled={pending || pin.length === 0}
                className="flex h-14 touch-manipulation select-none items-center justify-center rounded-2xl text-muted-foreground transition hover:bg-muted active:bg-stone-200 disabled:opacity-30"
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
              onPointerDown={alPresionar(tecla)}
              onClick={alHacerClick(() => agregar(tecla))}
              onKeyDown={alTeclearBoton(tecla)}
              disabled={pending || pin.length >= 4}
              className="flex h-14 touch-manipulation select-none items-center justify-center rounded-2xl border border-border bg-card text-xl font-semibold shadow-sm transition hover:bg-muted active:scale-[0.98] active:bg-stone-200 disabled:opacity-40"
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
