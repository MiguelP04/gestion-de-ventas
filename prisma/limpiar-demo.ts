import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const demo = await prisma.cliente.findMany({
    where: { notas: "Datos de prueba" },
    select: { id: true, nombre: true },
  });

  if (demo.length === 0) {
    console.log("No hay datos demo para eliminar.");
    return;
  }

  const resultado = await prisma.cliente.deleteMany({
    where: { id: { in: demo.map((cliente) => cliente.id) } },
  });

  console.log(
    `Eliminadas ${resultado.count} clientas demo: ${demo.map((cliente) => cliente.nombre).join(", ")}.`,
  );

  const [clientes, ventas, abonos, importaciones] = await Promise.all([
    prisma.cliente.count(),
    prisma.venta.count(),
    prisma.abono.count(),
    prisma.importacion.count(),
  ]);

  console.log(
    `Quedan en la base: ${clientes} clientas, ${ventas} ventas, ${abonos} abonos, ${importaciones} importaciones.`,
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
