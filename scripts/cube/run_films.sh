#!/bin/bash
# run_films.sh "STAGE SIZE [SEED]" ...   Builds this tree, serves it for as long as it takes, and films the draft's own pages at these stages, three at a time.
#   STAGE  door, or one of lay.py: pick:12, build, spoils, build1, spoils2, build2, lost1, over:3          SIZE  desk, side, phone
#   run_films.sh "door desk" "spoils2 side" "over:0 desk"     The sheets: ./shots/run-STAGE-SIZE/sheets          AT=8460: films what is served there already
set -u
[ $# -ge 1 ] || { sed -n '2,4s/^# //p' "$0"; exit 1; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd) top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd) lead=$(cd "$(dirname "${BASH_SOURCE[0]}")/../table/lead" && pwd)
port=${AT:-}; export MATCHES=${MATCHES:-${HANDS:-$HOME/hands}/matches}
if [ -z "$port" ]; then
  port=$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
  "$lead/heavy.sh" "$lead/serve.sh" "$port" || exit 1
  trap '"$lead/serve.sh" stop "$port"' EXIT
fi
one() {
  read -r stage size seed <<< "$1"; local out=$top/shots/run-${stage/:/}-$size what=${stage%%[0-9:]*} id=; mkdir -p "$out"
  [ "$what" = lost ] && what=build
  [ "$stage" = door ] || id=$(python "$here/lay.py" "$stage" "${seed:-5}")
  "$lead/heavy.sh" timeout 200 node "$here/run_film.mjs" "$what" "$size" "$port" "$out" $id > "$out/said" 2>&1
  python "$lead/sheet.py" "$out" >> "$out/said" 2>&1
  echo "=== $1: ${out#"$top/"}/sheets"; cat "$out/said"
}
for film in "$@"; do one "$film" & all+=" $!"; done; wait $all
