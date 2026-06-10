#!/usr/bin/env bash
set -euo pipefail

DB_DIR="./data"
DB_FILE="$DB_DIR/station_transfare.db"

if [ ! -f "$DB_FILE" ]; then
  echo "Database not found. Initializing..."
  mkdir -p "$DB_DIR"
fi

echo "Starting server..."
bun run src/index.ts
