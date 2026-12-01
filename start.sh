#!/usr/bin/env bash
# macOS / Linux start. Run:  bash start.sh
cd "$(dirname "$0")"
if [ ! -x .venv/bin/python ]; then
  echo "Run setup first:  bash setup.sh"
  exit 1
fi
exec .venv/bin/python server.py "$@"
