import Link from "next/link";
import {
  FileSpreadsheet,
  KeyRound,
  LogOut,
  ShieldCheck,
  Smartphone,
  Upload,
} from "lucide-react";
import { logoutAction } from "@/lib/actions/auth";
import { APP_NAME, CURRENCY, LOCALE, TIME_ZONE } from "@/lib/constants";
import { APP_VERSION } from "@/lib/version";
import { PageHeader } from "@/components/page-header";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { CambiarPinForm } from "@/components/cambiar-pin-form";
import { ConfirmButton } from "@/components/ui/confirm-button";
import { buttonStyles } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function AjustesPage({
  searchParams,
}: {
  searchParams: Promise<{ ok?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="animate-in pb-8">
      <PageHeader title="Ajustes" subtitle={APP_NAME} />

      {params.ok === "pin" ? (
        <div className="mx-5 mb-3 rounded-2xl bg-success-soft px-4 py-3 text-sm font-medium text-success">
          PIN actualizado. Las otras sesiones quedaron cerradas.
        </div>
      ) : null}

      <div className="space-y-4 px-5">
        <Card>
          <div className="mb-3 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm">Seguridad</CardTitle>
              <CardDescription className="text-xs">
                PIN de 4 dígitos. Si alguien más lo sabe, cámbialo.
              </CardDescription>
            </div>
          </div>
          <CambiarPinForm />
        </Card>

        <Card>
          <div className="mb-3 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Upload className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm">Datos</CardTitle>
              <CardDescription className="text-xs">
                Carga inicial y respaldo de la información.
              </CardDescription>
            </div>
          </div>
          <div className="space-y-2">
            <Link
              href="/importar"
              className={buttonStyles({ variant: "outline", size: "md", className: "w-full justify-start" })}
            >
              <Upload className="h-4 w-4" />
              Importar deudas del papel
            </Link>
            <Link
              href="/api/export?todo=1"
              className={buttonStyles({ variant: "outline", size: "md", className: "w-full justify-start" })}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Descargar respaldo completo en Excel
            </Link>
            <Link
              href="/reportes"
              className={buttonStyles({ variant: "ghost", size: "md", className: "w-full justify-start" })}
            >
              <FileSpreadsheet className="h-4 w-4" />
              Ver reportes
            </Link>
          </div>
        </Card>

        <Card>
          <div className="mb-3 flex items-start gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Smartphone className="h-4 w-4" />
            </div>
            <div>
              <CardTitle className="text-sm">Aplicación</CardTitle>
              <CardDescription className="text-xs">
                Instálala en el teléfono desde el menú del navegador: “Agregar a pantalla de
                inicio”.
              </CardDescription>
            </div>
          </div>
          <dl className="space-y-1.5 rounded-2xl bg-muted/60 px-3 py-2.5 text-xs">
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Versión</dt>
              <dd className="font-medium">{APP_VERSION}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Zona horaria</dt>
              <dd className="font-medium">{TIME_ZONE}</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Moneda</dt>
              <dd className="font-medium">
                {CURRENCY} · {LOCALE}
              </dd>
            </div>
          </dl>
        </Card>

        <form action={logoutAction}>
          <ConfirmButton
            message="¿Cerrar sesión en este dispositivo?"
            variant="ghost"
            size="md"
            className="w-full text-danger hover:bg-danger-soft"
          >
            <LogOut className="h-4 w-4" />
            Cerrar sesión
          </ConfirmButton>
        </form>

        <p className="text-center text-[11px] text-muted-foreground">
          Hecho para llevar las cuentas claras, sin cuadernos.
        </p>
      </div>
    </main>
  );
}
