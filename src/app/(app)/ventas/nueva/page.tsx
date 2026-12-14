import { getClientesConSaldo } from "@/lib/queries";
import { formatDateInput, todayDateOnly } from "@/lib/dates";
import { PageHeader } from "@/components/page-header";
import { VentaForm } from "@/components/venta-form";

export const dynamic = "force-dynamic";

export default async function NuevaVentaPage({
  searchParams,
}: {
  searchParams: Promise<{ cliente?: string; descripcion?: string; encargo?: string }>;
}) {
  const params = await searchParams;
  const clientes = await getClientesConSaldo();
  const hoy = formatDateInput(todayDateOnly());

  return (
    <main className="animate-in">
      <PageHeader
        title="Nueva venta"
        subtitle="Anota qué se llevó y cuánto queda debiendo"
        backHref="/inicio"
      />
      <div className="px-5">
        <VentaForm
          clientes={clientes.map((cliente) => ({
            id: cliente.id,
            nombre: cliente.nombre,
            telefono: cliente.telefono,
            saldoCentavos: cliente.saldoCentavos,
          }))}
          defaultClienteId={params.cliente}
          defaultDescripcion={params.descripcion}
          encargoId={params.encargo}
          hoy={hoy}
        />
      </div>
    </main>
  );
}
