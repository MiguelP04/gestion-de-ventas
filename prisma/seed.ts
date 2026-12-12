import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const pin = process.env.INITIAL_PIN || "1234";
  if (!/^\d{4}$/.test(pin)) {
    throw new Error("INITIAL_PIN debe tener exactamente 4 dígitos.");
  }

  const existente = await prisma.configuracion.findUnique({ where: { id: "singleton" } });
  if (existente) {
    console.log("La configuración ya existe. No se cambió el PIN.");
    return;
  }

  const pinHash = await bcrypt.hash(pin, 10);
  await prisma.configuracion.create({
    data: {
      id: "singleton",
      pinHash,
      sessionVersion: 1,
    },
  });

  console.log(`PIN inicial configurado: ${pin}`);
  console.log("Cámbialo desde Ajustes después del primer ingreso.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
