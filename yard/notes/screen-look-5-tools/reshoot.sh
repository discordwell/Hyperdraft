#!/bin/sh
# Photographs every 1440x900 frame again, each on a page that has just drawn another state at another size (so a
# stale canvas would show), into $1; then compare.py diffs them with the gfx loop's photographs.
OUT=$1; mkdir -p "$OUT"
D="$(dirname "$0")/d.sh"
Y="$(cd "$(dirname "$0")/../.." && pwd)"
$D '{"op":"open","frozen":true}' >/dev/null
for f in "$Y/loops/frames.jsonl" "$Y/packages/client/gfx/out/client-frames.jsonl"; do
  python3 -c "import json,sys
for l in open(sys.argv[1]):
  if l.strip(): print(json.loads(l)['id'])" "$f" | while read -r id; do
    n=$(echo "$id" | sed 's|/|__|g')
    $D "{\"op\":\"load\",\"id\":\"$id\",\"file\":\"$f\"}" >/dev/null
    $D "{\"op\":\"eval\",\"js\":\"window.__yard.settled()\"}" >/dev/null
    $D "{\"op\":\"shotTo\",\"path\":\"$OUT/$n@1440x900.png\"}" >/dev/null
  done
done
echo reshoot done
