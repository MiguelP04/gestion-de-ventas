import Link from "next/link";
import { Wallet } from "lucide-react";
import { getClientesConSaldo } from "@/lib/queries";
import { formatDateInput, todayDateOnly } from "@/lib/dates";
import { PageHeader } from "@/components/page-header";
import { AbonoForm } from "@/components/abono-form";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonStyles } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function NuevoAbonoPage({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string }>;
}) {
  const params = await searchParams;
  const todos = await getClientesConSaldo();
  const conSaldo = todos.filter((cliente) => cliente.saldoCentavos > 0);
  const hoy = formatDateInput(todayDateOnly());

  return (
    <main className="animate-in">
      <PageHeader
        title="Registrar abono"
        subtitle="Anota cuánto pagó y qué día"
        backHref="/inicio"
      />
      <div className="px-5">
        {conSaldo.length === 0 ? (
          <Card className="p-0">
            <EmptyState
              icon={<Wallet className="h-5 w-5" />}
              title="No hay saldos pendientes"
              description="Cuando una clienta deba algo, podrás registrar sus abonos aquí."
              action={
                <Link href="/ventas/nueva" className={buttonStyles({ size: "md" })}>
                  Registrar una venta
                </Link>
              }
            />
          </Card>
        ) : (
          <AbonoForm
            clientes={conSaldo.map((cliente) => ({
              id: cliente.id,
              nombre: cliente.nombre,
              telefono: cliente.telefono,
              saldoCentavos: cliente.saldoCentavos,
            }))}
            defaultClienteId={params.cliente}
            hoy={hoy}
          />
        )}
      </div>
    </main>
  );
}
