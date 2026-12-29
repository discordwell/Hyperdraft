#!/bin/bash
# there.sh 'SCENE SIZE OUT|step|step...' ...    on a rented machine: serves this tree as it is (rules as plain Python, the client live), films each, sheets into shots/own/OUT
cd "$(dirname "$0")/../.."; export MATCHES=$PWD/shots/m HYPERDRAFT_TABLE_DIR=$PWD/shots/m HYPERDRAFT_PICTURES_MADE=$HOME/hands/pictures; mkdir -p shots/m shots/own; cp scripts/own/m/* shots/m/ 2>/dev/null
free() { python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])'; }
back=$(free) PORT=$(free); export PORT
python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port $back --log-level warning > shots/own/server.log 2>&1 & s=$!
(cd frontend && VITE_BACKEND_TARGET=http://127.0.0.1:$back exec node node_modules/vite/bin/vite.js --host 127.0.0.1 --port $PORT --strictPort) > shots/own/vite.log 2>&1 & v=$!
trap 'kill $s $v' EXIT
for _ in $(seq 60); do curl -sfm 2 -o /dev/null http://127.0.0.1:$PORT/api/table/games && break; sleep 1; done
export DOOR_SHOT=1; one() {
  IFS='|' read -ra part <<< "$1"; read -r scene size out <<< "${part[0]}"
  if [ "$scene" = WIKI ]; then mkdir -p "shots/own/$out"; node scripts/own/wiki.mjs "$size" "shots/own/$out" "${part[@]:1}"; return; fi
  if [ "$scene" = POINT ]; then read -r _ _ _ deck foe seed skip <<< "${part[0]}"; node scripts/own/point.mjs "$size" "shots/own/$out" "$deck" "$foe" "$seed" "$skip"; return; fi
  case $scene in ID=*) id=${scene#ID=};; *) id=$(PYTHONPATH=. python scripts/own/laid.py "$scene" | awk '{print $2}');; esac; node scripts/own/scene.mjs "$id" "$size" "shots/own/$out" "${part[@]:1}"
  echo "=== $out"; python scripts/table/lead/sheet.py "shots/own/$out/film"
}
node -e "import('./scripts/table/lead/browse.mjs').then(async (m) => { const o = await m.open({}); await o.page.goto('http://127.0.0.1:$PORT/draft/mtg').catch(() => 0); await o.page.waitForTimeout(6000); await o.close() })" # the client is put together once
n=0 all=(); for what in "$@"; do one "$what" & all+=($!); n=$((n + 1)); [ $((n % 3)) -ne 0 ] || wait "${all[@]}"; done; wait "${all[@]}"
