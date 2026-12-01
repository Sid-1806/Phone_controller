#!/usr/bin/env bash
# macOS / Linux setup. Run:  bash setup.sh
set -e
cd "$(dirname "$0")"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Python 3 not found. Install it from https://www.python.org/downloads/ (or: brew install python)"
  exit 1
fi

echo "Creating Python environment..."
python3 -m venv .venv
.venv/bin/python -m pip install --upgrade pip
.venv/bin/python -m pip install -r requirements.txt

echo
echo "Done! Start the server with:  bash start.sh"
if [ "$(uname)" = "Darwin" ]; then
  echo
  echo "One-time on macOS: System Settings > Privacy & Security > Accessibility"
  echo "-> turn ON the app you run start.sh from (Terminal, iTerm, VS Code...)."
  echo "Without it, key presses can't reach your games."
fi
