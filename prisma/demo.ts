import { PrismaClient } from "@prisma/client";
import { addDays, todayDateOnly } from "../src/lib/dates";
import { normalizeText, onlyDigits } from "../src/lib/utils";

const prisma = new PrismaClient();

function fecha(daysAgo: number): Date {
  return addDays(todayDateOnly(), -daysAgo);
}

async function main() {
  const existentes = await prisma.cliente.count({ where: { notas: "Datos de prueba" } });
  if (existentes > 0) {
    console.log("Los datos de prueba ya existen. No se crearon de nuevo.");
    return;
  }

  const clientes = [
    {
      nombre: "María Demo",
      telefono: "0414-1234567",
      ventas: [
        { descripcion: "Blusa azul", montoCentavos: 30000, fecha: fecha(20) },
        { descripcion: "Pantalón negro", montoCentavos: 20000, fecha: fecha(12) },
      ],
      abonos: [
        { montoCentavos: 10000, fecha: fecha(10), metodo: "Efectivo" },
        { montoCentavos: 5000, fecha: fecha(3), metodo: "Zelle" },
      ],
    },
    {
      nombre: "Carmen Demo",
      telefono: "0416-9876543",
      ventas: [{ descripcion: "Vestido floral", montoCentavos: 45000, fecha: fecha(8) }],
      abonos: [{ montoCentavos: 15000, fecha: fecha(2), metodo: "Transferencia" }],
    },
    {
      nombre: "José Demo",
      telefono: "0424-5556677",
      ventas: [
        { descripcion: "Camisa blanca", montoCentavos: 25000, fecha: fecha(5) },
        { descripcion: "Zapatos", montoCentavos: 35000, fecha: fecha(5) },
      ],
      abonos: [],
    },
    {
      nombre: "Ana Demo",
      telefono: "0412-3334455",
      ventas: [{ descripcion: "Falda jean", montoCentavos: 28000, fecha: fecha(30) }],
      abonos: [
        { montoCentavos: 28000, fecha: fecha(15), metodo: "Efectivo" },
      ],
    },
  ];

  for (const cliente of clientes) {
    await prisma.cliente.create({
      data: {
        nombre: cliente.nombre,
        nombreBusqueda: normalizeText(cliente.nombre),
        telefono: cliente.telefono,
        telefonoBusqueda: onlyDigits(cliente.telefono),
        notas: "Datos de prueba",
        ventas: {
          create: cliente.ventas.map((venta) => ({
            descripcion: venta.descripcion,
            montoCentavos: venta.montoCentavos,
            fecha: venta.fecha,
          })),
        },
        abonos: {
          create: cliente.abonos.map((abono) => ({
            montoCentavos: abono.montoCentavos,
            fecha: abono.fecha,
            metodo: abono.metodo,
          })),
        },
      },
    });
  }

  console.log("Datos de prueba creados: 4 clientas, ventas y abonos.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
