# Gestión de Ventas — Funcionalidades y tecnologías

Aplicación web móvil para llevar las ventas a crédito (“fiados”) de un negocio pequeño: qué se llevó cada clienta, cuánto debe, qué abonos ha hecho y en qué fechas.

---

## 1. Para qué sirve

Sustituye el cuaderno de papel por una app instalable en el teléfono. Permite:

- Registrar cada artículo vendido a crédito, con su precio y fecha.
- Ver el saldo pendiente de cada clienta en todo momento.
- Anotar abonos parciales o totales, con fecha, método de pago y nota.
- Recordar la deuda por WhatsApp con un enlace preescrito.
- Consultar reportes mensuales y exportar todo a Excel.
- Anotar **encargos** que las clientas piden, aunque todavía no los compren.
- Importar las deudas que ya existen en papel mediante un archivo CSV, con vista previa y opción de deshacer.

No maneja inventario, stock ni fotos: solo ventas, abonos, saldos y encargos.

---

## 2. Funcionalidades

### 2.1 Acceso con PIN

- Una sola usuaria (la dueña del negocio).
- Ingreso con un PIN de 4 dígitos mediante teclado numérico en pantalla.
- El PIN se guarda cifrado con **bcrypt**; nunca se almacena en texto plano.
- La sesión se mantiene con una cookie firmada (**JWT**) durante un año.
- Límite de 5 intentos fallidos por cada 15 minutos y por IP (protección contra prueba de PINs).
- Al cambiar el PIN se invalidan las sesiones abiertas en otros dispositivos.
- Cierre de sesión manual desde Ajustes.

### 2.2 Inicio (panel del día)

- **Total por cobrar**: suma de todos los saldos pendientes.
- Cantidad de clientas con deuda.
- **Cobrado hoy** y **vendido hoy**.
- Totales del mes: abonos cobrados y ventas registradas, con su cantidad.
- Lista de clientas con saldo, ordenada de mayor a menor deuda.
- Accesos directos a “Nueva venta”, “Abonar” y al historial de cada clienta.
- Tarjeta con la cantidad de **encargos pendientes** cuando hay alguno.

### 2.3 Clientes

- Listado con búsqueda por nombre o teléfono (sin distinguir mayúsculas ni acentos).
- Filtros “Todas” y “Con saldo”.
- Cada fila muestra el saldo actual y su estado: **Debe**, **Al día** o **A favor**.
- Botón rápido para abonar directamente desde la lista.
- Crear y editar clienta con nombre, teléfono y notas.
- Eliminar clienta cuando no tiene movimientos activos (los anulados se borran junto con ella).

### 2.4 Detalle de clienta

- Saldo pendiente destacado, más total vendido y total abonado.
- Historial completo de movimientos en orden cronológico:
  - ventas (suman deuda),
  - abonos (restan deuda),
  - distintivo “Importado” para lo cargado desde papel.
- Botones para **Abonar**, **Nueva venta**, **Recordar por WhatsApp** y llamar.
- Anulación de una venta o un abono con confirmación; deja de contar para el saldo pero queda el registro.
- Las clientas sin movimientos activos pueden eliminarse. Para eliminar una que tenga movimientos, primero hay que anular sus ventas y abonos.

### 2.5 Ventas

- Selección de clienta existente con buscador, o creación de una nueva en el mismo formulario.
- Descripción de lo que se llevó (texto libre).
- Precio total y fecha.
- **Abono inicial opcional** con método de pago; la app muestra cuánto queda debiendo en tiempo real.
- Validaciones: monto mayor que cero, abono no mayor que el total, fecha válida.

### 2.6 Abonos

- Selección de clienta con saldo visible.
- Botón **“Pagar todo”** que rellena el saldo completo.
- Validación de que el abono no supere el saldo pendiente.
- Fecha, método de pago (Efectivo, Pago móvil, Transferencia, Zelle, Otro) y nota opcional.
- Vista previa del nuevo saldo antes de guardar.

### 2.7 Encargos

- Sección independiente de las ventas: un encargo **no genera deuda** ni afecta saldos.
- Cada encargo se asocia a una clienta registrada.
- Datos: descripción del artículo, cantidad, nota opcional y fecha.
- Estados: **Pendiente → Comprado → Entregado**, o **Cancelado** (se puede reactivar).
- Lista con filtros por estado y búsqueda por clienta, artículo o nota.
- **Registrar venta** desde un encargo: abre el formulario de venta con la clienta y la descripción precargadas; al guardar, el encargo pasa a *Entregado* y queda vinculado a la venta.
- Un encargo vinculado a una venta no se puede cancelar ni reabrir.
- Eliminación con confirmación; si ya tiene venta, la venta se conserva.

### 2.8 Reportes

- Navegación por mes (anterior / siguiente / selector).
- Resumen del mes: vendido, cobrado, por cobrar y número de deudoras.
- Listado de ventas del mes y de abonos del mes.
- Sección aparte para **saldos importados del papel**, que no cuentan como ventas ni cobros nuevos del mes.
- Exportación a Excel del mes o de todo el historial.

### 2.9 Importación desde papel (CSV)

- Formato de columnas: `cliente, telefono, tipo, concepto, monto, fecha, nota`.
- `tipo` acepta `articulo` (suma deuda) o `abono` (resta deuda). Cada artículo genera una venta independiente y cada abono un pago con su fecha.
- Fecha de corte configurable para los artículos sin fecha en el papel.
- **Vista previa** agrupada por clienta con artículos, abonos, saldo resultante y validaciones.
- Detección de errores (filas inválidas, montos, fechas) y advertencias.
- Posibilidad de registrar clientas nuevas o reutilizar las existentes por teléfono o nombre.
- Cada carga se guarda como un lote identificado.
- **Deshacer importación**: elimina los movimientos del lote y las clientas creadas por él que no tengan otros movimientos.
- Plantilla de ejemplo descargable en `/plantilla-importacion.csv`.
- Los movimientos importados no cuentan como ventas/cobros del mes en curso; se muestran como deuda inicial.

### 2.10 Exportación a Excel

Genera un archivo `.xlsx` con cuatro hojas:

- **Resumen**: total por cobrar, deudoras, ventas y abonos del período (nuevos e importados), cantidad de registros.
- **Saldos**: una fila por clienta con total vendido, total abonado, saldo y último abono.
- **Ventas**: detalle de artículos con fecha, clienta, descripción, monto, origen y estado.
- **Abonos**: detalle de pagos con fecha, clienta, monto, método, nota, origen y estado.

Los movimientos anulados aparecen marcados como “Anulada/Anulado”, pero no suman en los totales.

### 2.11 Ajustes

- Cambio de PIN con validación del PIN actual y confirmación.
- Acceso a importación y respaldo completo en Excel.
- Información de versión, zona horaria y moneda.
- Instrucciones para instalar la app en el teléfono.
- Cierre de sesión.

### 2.12 PWA instalable

- Manifiesto web con nombre “Gestión de Ventas” y nombre corto “Ventas”.
- Iconos para Android, iOS y modo maskable.
- Se puede “Agregar a pantalla de inicio” y abrir como app independiente.
- Sin modo offline en esta versión: los datos siempre se consultan en línea.

---

## 3. Reglas del negocio

- El **saldo de una clienta** = suma de ventas activas − suma de abonos activos.
- Las ventas y los abonos son **por clienta**, no se asignan a un artículo concreto.
- Un saldo negativo se muestra como **“A favor”**.
- No se permiten abonos que superen el saldo pendiente.
- Los montos se guardan en **centavos enteros** para evitar errores de redondeo y se muestran como `$1.234,56` (formato `es-VE`).
- Las fechas se guardan solo como día (`date`), sin hora, y se interpretan en la zona horaria **America/Caracas** para calcular “hoy”.
- Los movimientos anulados y las importaciones deshechas se conservan como historial, pero no afectan los saldos.
- Un **encargo** no es una venta: no suma deuda, no aparece en reportes de ventas y no se le pueden aplicar abonos. Solo se convierte en deuda cuando se registra la venta desde el encargo.

---

## 4. Tecnologías

### Aplicación

- **Next.js 16** (App Router, Server Components, Server Actions) con **React 19**.
- **TypeScript** en todo el proyecto.
- **Tailwind CSS 4** para una interfaz móvil, con paleta verde azulado y neutros cálidos.
- **Lucide React** para iconografía.
- **Zod** para validación de datos en el servidor.

### Datos y autenticación

- **PostgreSQL** (Neon en producción) como base de datos.
- **Prisma 6** como ORM y sistema de migraciones.
- **bcryptjs** para el hash del PIN.
- **jose** para firmar y verificar la cookie de sesión (JWT HS256).

### Importación, exportación y utilidades

- **PapaParse** para leer archivos CSV de forma robusta.
- **ExcelJS** para generar los reportes `.xlsx` en el servidor.
- **sharp** para generar los iconos PNG de la PWA a partir de un SVG.

### Infraestructura

- **Vercel** para despliegue de la app Next.js.
- **Neon** para PostgreSQL administrado.
- **Git** para control de versiones.
- **PWA** (manifiesto + service worker mínimo) para instalación en el teléfono.

---

## 5. Estructura del proyecto

```
prisma/
  schema.prisma          Modelo de datos (Cliente, Venta, Abono, Importacion…)
  migrations/            Migraciones SQL
  seed.ts                Crea el PIN inicial
  demo.ts                Datos de prueba
src/
  app/
    (app)/               Páginas protegidas: inicio, clientes, encargos, ventas, abonos, reportes, importar, ajustes
    api/export/          Generación del Excel
    login/               Pantalla de PIN
  components/            Componentes de interfaz reutilizables
  lib/
    actions/             Server Actions (auth, clientes, movimientos, encargos, importación)
    import/              Lectura CSV y agrupación/validación
    auth.ts              Sesión y PIN
    queries.ts           Consultas de saldos y reportes
    money.ts             Formato y parseo de montos en centavos
    dates.ts             Fechas sin hora y zona horaria
scripts/
  local-db.ts            PostgreSQL local embebido para desarrollo
  generate-icons.mjs     Iconos de la PWA
docs/
  FUNCIONALIDADES.md     Este documento
```

---

## 6. Modelo de datos (resumen)

- **Cliente**: nombre, teléfono, notas, búsqueda normalizada, lote de importación.
- **Venta**: clienta, fecha, descripción, monto en centavos, lote de importación, fecha de anulación.
- **Abono**: clienta, fecha, monto, método, nota, lote de importación, fecha de anulación.
- **Encargo**: clienta, descripción, cantidad, nota, fecha, estado y venta vinculada (opcional).
- **Importación**: archivo, fecha de corte, totales, fecha de creación y de anulación.
- **Configuración**: hash del PIN y versión de sesión.
- **IntentoLogin**: registro de intentos fallidos por IP para el límite de intentos.

---

## 7. Puesta en marcha (desarrollo)

```bash
npm install
cp .env.example .env      # configurar DATABASE_URL, AUTH_SECRET e INITIAL_PIN
npm run db:local          # PostgreSQL local embebido (dejar corriendo)
npx prisma migrate deploy
npm run db:seed           # crea el PIN inicial
npm run dev               # http://localhost:3000
```

Para probar con datos de ejemplo: `npm run db:demo`.

### Variables de entorno

| Variable        | Uso                                                        |
| --------------- | ---------------------------------------------------------- |
| `DATABASE_URL`  | Cadena de conexión a PostgreSQL                            |
| `DIRECT_URL`    | Conexión directa (para migraciones en Neon)               |
| `AUTH_SECRET`   | Clave para firmar la cookie de sesión                      |
| `INITIAL_PIN`   | PIN de 4 dígitos que se crea con `npm run db:seed`         |

---

## 8. Versionado

La versión vive en un único lugar: `package.json`. `src/lib/version.ts` la expone como `APP_VERSION` y Ajustes la muestra.

Se usa versionado semántico `MAYOR.MENOR.PARCHE`:

- **PARCHE** (`1.1.0 → 1.1.1`): correcciones de errores y ajustes pequeños.
- **MENOR** (`1.1.0 → 1.2.0`): funciones nuevas compatibles (por ejemplo, inventario).
- **MAYOR** (`1.x → 2.0.0`): rediseños grandes o cambios incompatibles.

Reglas:

- No hace falta subir versión en cada commit, sino en cada entrega que llega a producción.
- Se actualiza con `npm version <versión> --no-git-tag-version`, lo que mantiene sincronizados `package.json` y `package-lock.json`.
- Se anota el cambio en `CHANGELOG.md`.
- Subir la versión **no** controla el despliegue ni la caché; Vercel despliega con cada push y el service worker no guarda caché. La versión es una etiqueta para saber qué está corriendo.

---

## 9. Despliegue en producción

1. Crear una base de datos en **Neon** y copiar sus cadenas de conexión.
2. Importar el repositorio en **Vercel**.
3. Configurar `DATABASE_URL`, `DIRECT_URL` y `AUTH_SECRET` en las variables de entorno del proyecto.
4. Ejecutar las migraciones con `npx prisma migrate deploy`.
5. Crear el PIN inicial con `npm run db:seed` (usando `INITIAL_PIN`).
6. Abrir la app en el teléfono y agregarla a la pantalla de inicio.

---

## 10. Limitaciones y siguientes pasos

- Sin modo offline: requiere conexión a internet.
- Moneda fija en USD; no hay conversión ni multi-moneda.
- Una sola usuaria; no hay roles.
- El PIN se puede restablecer solo desde el servidor (re-ejecutando el seed o cambiando el hash).
- Posibles mejoras: recordatorios programados, múltiples monedas, adjuntar fotos de comprobantes, historial de auditoría.
