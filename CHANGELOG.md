# Historial de cambios

Todas las versiones siguen [versionado semántico](https://semver.org/lang/es/).
La versión de la app se toma de `package.json`.

## [1.1.0] — 2026-12-14

### Agregado

- Sección **Encargos** con pestaña propia en la navegación.
- Registro de encargos por clienta: descripción, cantidad, nota y fecha.
- Estados: Pendiente, Comprado, Entregado y Cancelado, con reactivación.
- Lista con filtros por estado, contadores y búsqueda por clienta, artículo o nota.
- Conversión de un encargo en venta, con clienta y descripción precargadas; el encargo queda entregado y vinculado.
- Tarjeta de encargos pendientes en Inicio.

### Cambiado

- La versión de la app ahora se lee desde `package.json` (`src/lib/version.ts`), sin duplicarla en el código.

## [1.0.0] — 2026-12-14

### Agregado

- Despliegue en producción con **Vercel + Neon**.
- Copia de los datos locales a Neon y scripts `db:migrar-neon` y `db:copiar-neon`.
- Documentación de funcionalidades y guía de despliegue.

### Corregido

- Eliminación de clientas: ahora solo cuentan los movimientos activos, por lo que los anulados no bloquean el borrado.
- Conexión a Neon desde redes sin IPv6 (se fuerza IPv4 en los scripts).
- Se quitó el borrado definitivo de clientas con movimientos, para evitar accidentes.

## [0.1.0] — 2026-12-12

### Agregado

- Versión inicial: acceso con PIN, clientes, ventas, abonos, saldos, reportes, importación CSV, exportación a Excel, recordatorio por WhatsApp y PWA instalable.
