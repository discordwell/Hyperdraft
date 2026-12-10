#!/bin/sh
# Render every picture and the sheet from the model files, headless.
#   ./render.sh                  all pictures + sheet.png
#   ./render.sh --only miner_idle
# BLENDER may name the Blender binary; otherwise the macOS app or `blender` on PATH.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
. "$HERE/find-blender.sh"
exec "$BLENDER" -b --factory-startup --python-exit-code 2 --python "$HERE/render.py" -- "$@"
