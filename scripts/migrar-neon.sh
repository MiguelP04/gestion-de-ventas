#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [ ! -f .env.neon.local ]; then
  echo "Falta .env.neon.local con NEON_DATABASE_URL y NEON_DIRECT_URL."
  exit 1
fi

set -a
# shellcheck disable=SC1091
. ./.env.neon.local
set +a

if [ -z "${NEON_DATABASE_URL:-}" ] || [ -z "${NEON_DIRECT_URL:-}" ]; then
  echo "Configura NEON_DATABASE_URL y NEON_DIRECT_URL en .env.neon.local."
  exit 1
fi

# En redes sin IPv6, evita que el motor de Prisma intente resolver solo AAAA.
export RES_OPTIONS="${RES_OPTIONS:-no-aaaa}"

DATABASE_URL="$NEON_DATABASE_URL" DIRECT_URL="$NEON_DIRECT_URL" npx prisma migrate deploy
