#!/bin/bash
# The move-on walk at each size the look names (window W by H at browser zoom Z).
cd "$(dirname "$0")"
for s in "1024 600 1 1024x600" "1280 720 1 1280x720" "1366 768 1 1366x768" "1512 982 1 1512x982" "1920 1080 1 1920x1080" "1440 900 1.25 1440x900z125" "1280 800 1.25 1280x800z125" "1920 1080 1.25 1920x1080z125" "1366 768 1.1 1366x768z110"; do
  set -- $s
  echo "=== $4"
  python3 walk.py "$1" "$2" "$3" "$4" 2>&1 | tail -25
done
