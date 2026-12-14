# Gestión de Ventas

App web móvil para llevar las ventas a crédito (“fiados”): artículos vendidos, saldos pendientes, abonos y fechas de pago. Sustituye el cuaderno de papel y se instala en el teléfono como PWA.

## Funcionalidades

- Ingreso con PIN de 4 dígitos y sesión persistente.
- Registro de ventas por artículo y abonos por clienta.
- Saldo pendiente en tiempo real, con estados “Debe”, “Al día” y “A favor”.
- Recordatorio de deuda por WhatsApp.
- Reportes mensuales y exportación a Excel.
- Encargos de clientas pendientes de comprar o entregar, con conversión a venta.
- Importación de deudas existentes desde CSV, con vista previa y opción de deshacer.

La documentación completa de funcionalidades y tecnologías está en [`docs/FUNCIONALIDADES.md`](docs/FUNCIONALIDADES.md).

## Tecnologías

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL (Neon) · bcryptjs · jose · PapaParse · ExcelJS.

## Desarrollo

```bash
npm install
cp .env.example .env      # configurar DATABASE_URL, AUTH_SECRET e INITIAL_PIN
npm run db:local          # PostgreSQL local embebido (dejar corriendo)
npx prisma migrate deploy
npm run db:seed           # crea el PIN inicial
npm run dev               # http://localhost:3000
```

Datos de ejemplo: `npm run db:demo`.

## Scripts

| Script              | Descripción                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Servidor de desarrollo                       |
| `npm run build`     | Build de producción                          |
| `npm run start`     | Servir el build                              |
| `npm run db:local`  | PostgreSQL local embebido                    |
| `npm run db:seed`   | Crear el PIN inicial                         |
| `npm run db:demo`   | Cargar clientas y movimientos de ejemplo     |
| `npm run icons`     | Generar los iconos de la PWA                 |
| `npm run db:migrar-neon` | Aplicar migraciones en Neon             |
| `npm run db:copiar-neon` | Copiar los datos locales a Neon         |

## Versionado

La versión vive en `package.json`, se muestra en Ajustes y sigue versionado semántico: parche para correcciones, menor para funciones nuevas y mayor para cambios grandes. El historial está en [`CHANGELOG.md`](CHANGELOG.md).

## Despliegue

Vercel + Neon PostgreSQL. Ver la sección de despliegue en [`docs/FUNCIONALIDADES.md`](docs/FUNCIONALIDADES.md).
