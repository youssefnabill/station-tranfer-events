#!/usr/bin/env bash
set -euo pipefail

case "${1:-start}" in
  test)
    exec bun test --preload ./tests/setup.ts
    ;;
  start)
    mkdir -p "$(dirname "${DB_PATH:-/data/station_transfer.db}")"
    exec bun run src/index.ts
    ;;
  *)
    exec "$@"
    ;;
esac
