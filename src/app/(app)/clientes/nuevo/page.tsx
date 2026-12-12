import { PageHeader } from "@/components/page-header";
import { ClienteForm } from "@/components/cliente-form";

export const dynamic = "force-dynamic";

export default function NuevaClientePage() {
  return (
    <main className="animate-in">
      <PageHeader title="Nueva clienta" subtitle="Agrega sus datos" backHref="/clientes" />
      <div className="px-5">
        <ClienteForm modo="crear" />
      </div>
    </main>
  );
}
