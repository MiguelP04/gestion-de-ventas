-- CreateEnum
CREATE TYPE "EstadoEncargo" AS ENUM ('PENDIENTE', 'COMPRADO', 'ENTREGADO', 'CANCELADO');

-- CreateTable
CREATE TABLE "Encargo" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "descripcion" TEXT NOT NULL,
    "cantidad" INTEGER NOT NULL DEFAULT 1,
    "nota" TEXT,
    "fecha" DATE NOT NULL,
    "estado" "EstadoEncargo" NOT NULL DEFAULT 'PENDIENTE',
    "ventaId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Encargo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Encargo_ventaId_key" ON "Encargo"("ventaId");

-- CreateIndex
CREATE INDEX "Encargo_clienteId_fecha_idx" ON "Encargo"("clienteId", "fecha");

-- CreateIndex
CREATE INDEX "Encargo_estado_idx" ON "Encargo"("estado");

-- AddForeignKey
ALTER TABLE "Encargo" ADD CONSTRAINT "Encargo_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Encargo" ADD CONSTRAINT "Encargo_ventaId_fkey" FOREIGN KEY ("ventaId") REFERENCES "Venta"("id") ON DELETE SET NULL ON UPDATE CASCADE;
