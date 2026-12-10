#!/bin/sh
# Measure draft-2 with the art check, as the brief asks, and keep what it prints in ../measure/.
#   sh check.sh      (from this folder; runs in the lane's yard/)
set -u
HERE=$(cd "$(dirname "$0")/.." && pwd)
cd "$HERE/../../../../yard" || exit 2
pnpm -s yard art check "$HERE/final" --game beast > "$HERE/measure/check.final.txt" 2>&1; echo "final: exit $?"
pnpm -s yard art check "$HERE/final" --game beast --parts hue,vibrancy,busyness,consistency,likeness > "$HERE/measure/check.final.style-parts.txt" 2>&1; echo "final (style parts): exit $?"
pnpm -s yard art check "$HERE/screens" --game beast > "$HERE/measure/check.screens.txt" 2>&1; echo "screens: exit $?"
