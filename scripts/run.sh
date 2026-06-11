#!/usr/bin/env bash
set -euo pipefail

"$(dirname "$0")/ensure-bun.sh"

DB_DIR="./data"
DB_FILE="$DB_DIR/station_transfer.db"

if [ ! -f "$DB_FILE" ]; then
  echo "Database not found. Initializing..."
  mkdir -p "$DB_DIR"
fi

echo "Starting server..."
bun run src/index.ts
