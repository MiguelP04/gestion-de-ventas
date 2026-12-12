-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "Cliente" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "nombreBusqueda" TEXT NOT NULL,
    "telefono" TEXT,
    "telefonoBusqueda" TEXT,
    "notas" TEXT,
    "importacionId" TEXT,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Cliente_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Venta" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "descripcion" TEXT NOT NULL,
    "montoCentavos" INTEGER NOT NULL,
    "importacionId" TEXT,
    "anuladaEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Venta_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Abono" (
    "id" TEXT NOT NULL,
    "clienteId" TEXT NOT NULL,
    "fecha" DATE NOT NULL,
    "montoCentavos" INTEGER NOT NULL,
    "metodo" TEXT,
    "nota" TEXT,
    "importacionId" TEXT,
    "anuladoEn" TIMESTAMP(3),
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Abono_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Importacion" (
    "id" TEXT NOT NULL,
    "archivo" TEXT NOT NULL,
    "fechaCorte" DATE NOT NULL,
    "totalClientes" INTEGER NOT NULL DEFAULT 0,
    "totalVentas" INTEGER NOT NULL DEFAULT 0,
    "totalAbonos" INTEGER NOT NULL DEFAULT 0,
    "totalVentasCentavos" INTEGER NOT NULL DEFAULT 0,
    "totalAbonosCentavos" INTEGER NOT NULL DEFAULT 0,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "anuladaEn" TIMESTAMP(3),

    CONSTRAINT "Importacion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Configuracion" (
    "id" TEXT NOT NULL DEFAULT 'singleton',
    "pinHash" TEXT NOT NULL,
    "sessionVersion" INTEGER NOT NULL DEFAULT 1,
    "actualizadoEn" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Configuracion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IntentoLogin" (
    "id" TEXT NOT NULL,
    "ipHash" TEXT NOT NULL,
    "exitoso" BOOLEAN NOT NULL DEFAULT false,
    "creadoEn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "IntentoLogin_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Cliente_nombreBusqueda_idx" ON "Cliente"("nombreBusqueda");

-- CreateIndex
CREATE INDEX "Cliente_telefonoBusqueda_idx" ON "Cliente"("telefonoBusqueda");

-- CreateIndex
CREATE INDEX "Venta_clienteId_fecha_idx" ON "Venta"("clienteId", "fecha");

-- CreateIndex
CREATE INDEX "Venta_anuladaEn_idx" ON "Venta"("anuladaEn");

-- CreateIndex
CREATE INDEX "Venta_importacionId_idx" ON "Venta"("importacionId");

-- CreateIndex
CREATE INDEX "Abono_clienteId_fecha_idx" ON "Abono"("clienteId", "fecha");

-- CreateIndex
CREATE INDEX "Abono_anuladoEn_idx" ON "Abono"("anuladoEn");

-- CreateIndex
CREATE INDEX "Abono_importacionId_idx" ON "Abono"("importacionId");

-- CreateIndex
CREATE INDEX "IntentoLogin_ipHash_creadoEn_idx" ON "IntentoLogin"("ipHash", "creadoEn");

-- AddForeignKey
ALTER TABLE "Cliente" ADD CONSTRAINT "Cliente_importacionId_fkey" FOREIGN KEY ("importacionId") REFERENCES "Importacion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Venta" ADD CONSTRAINT "Venta_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Venta" ADD CONSTRAINT "Venta_importacionId_fkey" FOREIGN KEY ("importacionId") REFERENCES "Importacion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Abono" ADD CONSTRAINT "Abono_clienteId_fkey" FOREIGN KEY ("clienteId") REFERENCES "Cliente"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Abono" ADD CONSTRAINT "Abono_importacionId_fkey" FOREIGN KEY ("importacionId") REFERENCES "Importacion"("id") ON DELETE SET NULL ON UPDATE CASCADE;

