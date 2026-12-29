#!/bin/bash
# stills.sh "NAME SIZE LAID DO..." ...   Builds this tree, serves it, and takes pictures (still.mjs) into ./shots/still/NAME-*.png.
#   LAID   match:SEED a match of two ready decks, from its first hand · run:STAGE[:SEED] a draft laid down (lay.py) · scene:FILE:NTH the NTH line of FILE, a position for scene.py · /path a page
#   stills.sh "pick side run:pick:4 shot:a tap:.dr-tile@4 wait:500 shot:b"          DO's words have no blanks; those of a line of FILE may
set -u
[ $# -ge 1 ] || { sed -n '2,4s/^# //p' "$0"; exit 1; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd) top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd) lead=$(cd "$(dirname "${BASH_SOURCE[0]}")/../table/lead" && pwd)
export MATCHES=${MATCHES:-${HANDS:-$HOME/hands}/m-films}; port=${AT:-}
if [ -z "$port" ]; then
  port=$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
  "$lead/heavy.sh" "$lead/serve.sh" "$port" || exit 1
  trap '"$lead/serve.sh" stop "$port"' EXIT
fi
cd "$top" && mkdir -p shots/still
one() {
  read -ra w <<< "$1"; name=${w[0]} size=${w[1]} laid=${w[2]}; do=(); for d in "${w[@]:3}"; do do+=("${d/#shot:/shot:$name-}"); done
  case $laid in
  run:*) IFS=: read -r _ stage seed <<< "$(sed -E 's/run:(pick|over|ends):/run:\1_/' <<< "$laid")"; stage=${stage/_/:}; id=$(python scripts/cube/lay.py "$stage" ${seed:-} 2>> shots/still/laid | tail -n 1); path=/draft/draft/run/${id%% *};;
  match:*) id=$(curl -s -H 'Content-Type: application/json' -d "{\"game\":\"draft\",\"level\":\"regular\",\"seed\":${laid#match:}}" "http://127.0.0.1:$port/api/table" | python3 -c 'import json,sys; print(json.load(sys.stdin)["id"])'); path=/play/$id;;
  scene:*) IFS=: read -r _ file nth <<< "$laid"; id=$(eval "python scripts/cube/scene.py $(sed -n "${nth}p" "$file")" 2>> shots/still/laid | head -n 1); path=/play/$id;;
  *) path=$laid;;
  esac
  echo "=== $name $size $path"; timeout 120 node "$here/still.mjs" "$size" "http://127.0.0.1:$port$path" shots/still "${do[@]}" 2>&1 | tail -n 14
}
for a in "$@"; do (HEAVY_IN='' exec 7> /dev/null; "$lead/heavy.sh" bash -c "$(declare -f one); here='$here' port='$port'; one \"\$1\"" _ "$a") & done; wait $(jobs -p)
