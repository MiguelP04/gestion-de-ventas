import { notFound } from "next/navigation";
import { getClientesConSaldo, getEncargoDetalle } from "@/lib/queries";
import { formatDateInput } from "@/lib/dates";
import { actualizarEncargoAction } from "@/lib/actions/encargos";
import { PageHeader } from "@/components/page-header";
import { EncargoForm } from "@/components/encargo-form";

export const dynamic = "force-dynamic";

export default async function EditarEncargoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const encargo = await getEncargoDetalle(id);

  if (!encargo) notFound();

  const clientes = await getClientesConSaldo();

  return (
    <main className="animate-in">
      <PageHeader
        title="Editar encargo"
        subtitle={encargo.cliente.nombre}
        backHref={`/encargos/${encargo.id}`}
      />
      <div className="px-5">
        <EncargoForm
          clientes={clientes.map((cliente) => ({
            id: cliente.id,
            nombre: cliente.nombre,
            telefono: cliente.telefono,
          }))}
          hoy={formatDateInput(encargo.fecha)}
          action={actualizarEncargoAction}
          submitLabel="Guardar cambios"
          defaultValues={{
            id: encargo.id,
            clienteId: encargo.clienteId,
            descripcion: encargo.descripcion,
            cantidad: encargo.cantidad,
            nota: encargo.nota,
            fecha: formatDateInput(encargo.fecha),
          }}
        />
      </div>
    </main>
  );
}
