import Link from "next/link";
import { Users } from "lucide-react";
import { getClientesConSaldo } from "@/lib/queries";
import { formatDateInput, todayDateOnly } from "@/lib/dates";
import { crearEncargoAction } from "@/lib/actions/encargos";
import { PageHeader } from "@/components/page-header";
import { EncargoForm } from "@/components/encargo-form";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonStyles } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function NuevoEncargoPage() {
  const clientes = await getClientesConSaldo();
  const hoy = formatDateInput(todayDateOnly());

  return (
    <main className="animate-in">
      <PageHeader
        title="Nuevo encargo"
        subtitle="Anota lo que pidió la clienta"
        backHref="/encargos"
      />
      <div className="px-5">
        {clientes.length > 0 ? (
          <EncargoForm
            clientes={clientes.map((cliente) => ({
              id: cliente.id,
              nombre: cliente.nombre,
              telefono: cliente.telefono,
            }))}
            hoy={hoy}
            action={crearEncargoAction}
            submitLabel="Guardar encargo"
          />
        ) : (
          <Card className="p-0">
            <EmptyState
              icon={<Users className="h-5 w-5" />}
              title="Primero registra una clienta"
              description="Los encargos se asocian a una clienta registrada."
              action={
                <Link href="/clientes/nuevo" className={buttonStyles({ size: "md" })}>
                  Crear clienta
                </Link>
              }
            />
          </Card>
        )}
      </div>
    </main>
  );
}
