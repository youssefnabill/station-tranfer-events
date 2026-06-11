#!/usr/bin/env bash
set -euo pipefail

if command -v bun >/dev/null 2>&1; then
  exit 0
fi

cat >&2 <<'EOF'
Error: 'bun' was not found on your PATH.

This project runs on bun. Install it using one of the options below,
then restart your shell and re-run this command.

  Option 1 — mise (recommended; installs the version pinned in mise.toml):
    macOS / Ubuntu:  curl https://mise.run | sh
    Windows:         winget install jdx.mise
    then, inside this project:  mise install

  Option 2 — bun directly:
    macOS / Ubuntu:  curl -fsSL https://bun.sh/install | bash
    Windows:         powershell -c "irm bun.sh/install.ps1 | iex"

  Option 3 — Docker (no local tools needed):
    docker compose up --build

More info: https://mise.jdx.dev | https://bun.sh
EOF
exit 1
