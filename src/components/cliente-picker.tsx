"use client";

import { useMemo, useState } from "react";
import { Check, Plus, Search, UserRound, X } from "lucide-react";
import { formatMoney } from "@/lib/money";
import { formatPhoneDisplay, normalizeText, onlyDigits } from "@/lib/utils";
import { Input, Label } from "./ui/input";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

export type ClienteOpcion = {
  id: string;
  nombre: string;
  telefono: string | null;
  saldoCentavos?: number;
};

export function ClientePicker({
  clientes,
  defaultClienteId,
  name = "clienteId",
  mostrarSaldo = false,
  permitirNuevo = true,
  onClienteChange,
}: {
  clientes: ClienteOpcion[];
  defaultClienteId?: string;
  name?: string;
  mostrarSaldo?: boolean;
  permitirNuevo?: boolean;
  onClienteChange?: (cliente: ClienteOpcion | null) => void;
}) {
  const inicial = defaultClienteId ? clientes.find((cliente) => cliente.id === defaultClienteId) : undefined;
  const [selected, setSelected] = useState<ClienteOpcion | null>(inicial ?? null);
  const [query, setQuery] = useState("");
  const [creando, setCreando] = useState(false);
  const [nuevoNombre, setNuevoNombre] = useState("");
  const [nuevoTelefono, setNuevoTelefono] = useState("");

  const filtrados = useMemo(() => {
    const q = query.trim();
    if (!q) return clientes.slice(0, 6);
    const nombre = normalizeText(q);
    const digitos = onlyDigits(q);
    return clientes
      .filter(
        (cliente) =>
          normalizeText(cliente.nombre).includes(nombre) ||
          (digitos.length > 0 && onlyDigits(cliente.telefono ?? "").includes(digitos)),
      )
      .slice(0, 8);
  }, [clientes, query]);

  const seleccionar = (cliente: ClienteOpcion) => {
    setSelected(cliente);
    setQuery("");
    setCreando(false);
    onClienteChange?.(cliente);
  };

  const cambiar = () => {
    setSelected(null);
    onClienteChange?.(null);
  };

  if (selected) {
    return (
      <div className="rounded-2xl border border-primary/20 bg-primary-soft/40 p-3">
        <input type="hidden" name={name} value={selected.id} />
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-bold text-primary-foreground">
            {selected.nombre.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{selected.nombre}</p>
            <p className="truncate text-xs text-muted-foreground">
              {selected.telefono ? formatPhoneDisplay(selected.telefono) : "Sin teléfono"}
              {mostrarSaldo && typeof selected.saldoCentavos === "number"
                ? ` · Saldo ${formatMoney(selected.saldoCentavos)}`
                : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={cambiar}
            className="rounded-lg p-2 text-muted-foreground hover:bg-card hover:text-foreground"
            aria-label="Cambiar clienta"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  if (creando) {
    return (
      <div className="rounded-2xl border border-border bg-card p-3">
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm font-semibold">Nueva clienta</p>
          <button
            type="button"
            onClick={() => setCreando(false)}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"
            aria-label="Cancelar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="space-y-3">
          <div>
            <Label htmlFor="nuevoClienteNombre">Nombre</Label>
            <Input
              id="nuevoClienteNombre"
              name="nuevoClienteNombre"
              value={nuevoNombre}
              onChange={(event) => setNuevoNombre(event.target.value)}
              placeholder="Nombre de la clienta"
              autoFocus
              required
            />
          </div>
          <div>
            <Label htmlFor="nuevoClienteTelefono">Teléfono (opcional)</Label>
            <Input
              id="nuevoClienteTelefono"
              name="nuevoClienteTelefono"
              value={nuevoTelefono}
              onChange={(event) => setNuevoTelefono(event.target.value)}
              placeholder="0414-1234567"
              inputMode="tel"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Buscar por nombre o teléfono..."
          className="pl-10"
          autoComplete="off"
        />
      </div>

      {filtrados.length > 0 ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          {filtrados.map((cliente) => (
            <button
              key={cliente.id}
              type="button"
              onClick={() => seleccionar(cliente)}
              className="flex w-full items-center gap-3 border-b border-border px-3 py-2.5 text-left last:border-b-0 hover:bg-muted/60"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-muted text-xs font-bold text-muted-foreground">
                {cliente.nombre.slice(0, 1).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{cliente.nombre}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {cliente.telefono ? formatPhoneDisplay(cliente.telefono) : "Sin teléfono"}
                  {mostrarSaldo && typeof cliente.saldoCentavos === "number"
                    ? ` · ${formatMoney(cliente.saldoCentavos)}`
                    : ""}
                </p>
              </div>
              <Check className="h-4 w-4 text-primary" />
            </button>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-border bg-card px-4 py-5 text-center">
          <UserRound className="mb-1.5 h-5 w-5 text-muted-foreground" />
          <p className="text-sm font-medium">No se encontró esa clienta</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Puedes crearla ahora mismo.
          </p>
        </div>
      )}

      {permitirNuevo ? (
        <Button
          type="button"
          variant="outline"
          size="md"
          className="w-full"
          onClick={() => {
            setNuevoNombre(query.trim());
            setCreando(true);
          }}
        >
          <Plus className="h-4 w-4" />
          {query.trim() ? `Crear "${query.trim()}"` : "Crear nueva clienta"}
        </Button>
      ) : null}

      <input type="hidden" name={name} value="" />
    </div>
  );
}
