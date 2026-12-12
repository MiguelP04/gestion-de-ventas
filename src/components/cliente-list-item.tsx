import Link from "next/link";
import { ChevronRight, Wallet } from "lucide-react";
import type { ClienteConSaldo } from "@/lib/queries";
import { formatMoney } from "@/lib/money";
import { formatDateDisplay } from "@/lib/dates";
import { formatPhoneDisplay } from "@/lib/utils";
import { Badge } from "./ui/badge";

export function ClienteListItem({
  cliente,
  mostrarTelefono = true,
}: {
  cliente: ClienteConSaldo;
  mostrarTelefono?: boolean;
}) {
  const debe = cliente.saldoCentavos > 0;
  const aFavor = cliente.saldoCentavos < 0;

  return (
    <div className="flex items-center gap-2 px-4 py-3">
      <Link
        href={`/clientes/${cliente.id}`}
        className="flex min-w-0 flex-1 items-center gap-3"
      >
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-sm font-bold text-primary">
          {cliente.nombre.slice(0, 1).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{cliente.nombre}</p>
          <p className="truncate text-xs text-muted-foreground">
            {mostrarTelefono && cliente.telefono
              ? formatPhoneDisplay(cliente.telefono)
              : cliente.ultimoAbono
                ? `Último abono: ${formatDateDisplay(cliente.ultimoAbono)}`
                : "Sin abonos todavía"}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p
            className={`text-sm font-bold tabular ${
              debe ? "text-foreground" : aFavor ? "text-warning" : "text-success"
            }`}
          >
            {aFavor ? `+${formatMoney(Math.abs(cliente.saldoCentavos))}` : formatMoney(cliente.saldoCentavos)}
          </p>
          <Badge variant={debe ? "warning" : aFavor ? "default" : "success"} className="mt-0.5">
            {debe ? "Debe" : aFavor ? "A favor" : "Al día"}
          </Badge>
        </div>
      </Link>
      {debe ? (
        <Link
          href={`/abonos/nuevo?cliente=${cliente.id}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-primary shadow-sm"
          aria-label={`Registrar abono a ${cliente.nombre}`}
        >
          <Wallet className="h-4 w-4" />
        </Link>
      ) : (
        <Link
          href={`/clientes/${cliente.id}`}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground shadow-sm"
          aria-label={`Ver ${cliente.nombre}`}
        >
          <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
