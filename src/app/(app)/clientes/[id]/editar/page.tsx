import { notFound } from "next/navigation";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/page-header";
import { ClienteForm } from "@/components/cliente-form";

export const dynamic = "force-dynamic";

export default async function EditarClientePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const cliente = await prisma.cliente.findUnique({
    where: { id },
    select: { id: true, nombre: true, telefono: true, notas: true },
  });

  if (!cliente) notFound();

  return (
    <main className="animate-in">
      <PageHeader
        title="Editar clienta"
        subtitle={cliente.nombre}
        backHref={`/clientes/${cliente.id}`}
      />
      <div className="px-5">
        <ClienteForm modo="editar" cliente={cliente} />
      </div>
    </main>
  );
}
