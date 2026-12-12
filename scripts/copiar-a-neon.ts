import { existsSync } from "node:fs";
import { PrismaClient } from "@prisma/client";

// Carga las credenciales de Neon y la base local sin sobrescribir variables ya definidas.
if (existsSync(".env.neon.local")) {
  process.loadEnvFile(".env.neon.local");
}
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

const sourceUrl = process.env.DATABASE_URL;
const targetUrl = process.env.NEON_DATABASE_URL;

if (!sourceUrl) {
  console.error("Falta DATABASE_URL de la base local en .env.");
  process.exit(1);
}

if (!targetUrl) {
  console.error("Falta NEON_DATABASE_URL. Configúrala en .env.neon.local.");
  process.exit(1);
}

// En redes sin IPv6, evita que el motor de Prisma intente resolver solo AAAA.
process.env.RES_OPTIONS ??= "no-aaaa";

const source = new PrismaClient({ datasourceUrl: sourceUrl });
const target = new PrismaClient({ datasourceUrl: targetUrl });

async function main() {
  const [destinoClientes, destinoConfiguracion] = await Promise.all([
    target.cliente.count(),
    target.configuracion.count(),
  ]);

  if (destinoClientes > 0 || destinoConfiguracion > 0) {
    throw new Error(
      "La base de Neon ya tiene datos. No se copió nada para evitar duplicados.",
    );
  }

  const [configuracion, importaciones, clientes, ventas, abonos] = await Promise.all([
    source.configuracion.findMany(),
    source.importacion.findMany(),
    source.cliente.findMany(),
    source.venta.findMany(),
    source.abono.findMany(),
  ]);

  await target.$transaction(
    async (tx) => {
      if (configuracion.length > 0) {
        await tx.configuracion.createMany({ data: configuracion });
      }
      if (importaciones.length > 0) {
        await tx.importacion.createMany({ data: importaciones });
      }
      if (clientes.length > 0) {
        await tx.cliente.createMany({ data: clientes });
      }
      if (ventas.length > 0) {
        await tx.venta.createMany({ data: ventas });
      }
      if (abonos.length > 0) {
        await tx.abono.createMany({ data: abonos });
      }
    },
    { timeout: 60000, maxWait: 10000 },
  );

  const [destinoClientesFinal, destinoVentas, destinoAbonos, destinoImportaciones] =
    await Promise.all([
      target.cliente.count(),
      target.venta.count(),
      target.abono.count(),
      target.importacion.count(),
    ]);

  console.log("Copia completada:");
  console.log(`  Configuración/PIN: ${configuracion.length}`);
  console.log(`  Importaciones: ${importaciones.length} → ${destinoImportaciones}`);
  console.log(`  Clientas: ${clientes.length} → ${destinoClientesFinal}`);
  console.log(`  Ventas: ${ventas.length} → ${destinoVentas}`);
  console.log(`  Abonos: ${abonos.length} → ${destinoAbonos}`);

  if (
    clientes.length !== destinoClientesFinal ||
    ventas.length !== destinoVentas ||
    abonos.length !== destinoAbonos ||
    importaciones.length !== destinoImportaciones
  ) {
    throw new Error("Los conteos no coinciden. Revisa la copia antes de usar producción.");
  }

  console.log("Verificado: los datos coinciden con la base local.");
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  })
  .finally(async () => {
    await source.$disconnect();
    await target.$disconnect();
  });
