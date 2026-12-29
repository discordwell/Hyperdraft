#!/bin/bash
# serve.sh [PORT=8400]   Builds this tree as the site has it (the client, the rules compiled) into a folder of its own and serves that on PORT, in place of what
# this script served there before. Open matches go on, and the tree can be worked in meanwhile. A mend compiles only the game it touched.
#   BUILD=1        only builds, and prints the folder;   AT=FOLDER serves one that is built
#   HANDS          (~/hands) where builds, matches and compiled rules lie; the seats of scripts/table/hands look there. MATCHES: another folder for the matches
#   HYPERDRAFT_PICTURES   a checkout that has the paintings (git lfs pull), if this one has only their pointers
# `serve.sh stop PORT` ends it. The Python on the PATH has to have requirements-server.txt.
set -eu
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd) top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)
H=${HANDS:-$HOME/hands}; mkdir -p "$H/serve"
stop() {  # what this script started on that port, by its number; a server with open pages can take long to end by itself
  local pid; pid=$(cat "$H/serve/$1.pid" 2> /dev/null) || return 0
  if ps -o args= -p "$pid" 2> /dev/null | grep -q "src.server.main:socket_app.* --port $1 "; then
    kill "$pid" 2> /dev/null || true
    for _ in $(seq 20); do kill -0 "$pid" 2> /dev/null || break; sleep .5; done
    kill -9 "$pid" 2> /dev/null || true
  fi
  rm -f "$H/serve/$1.pid"
}
[ "${1:-}" != stop ] || { stop "$2"; exit 0; }
port=${1:-8400} at=${AT:-}

if [ -z "$at" ]; then
  at=$H/serve/$(git -C "$top" rev-parse --short=10 HEAD)-$(date -u +%d%H%M%S); mkdir -p "$at/frontend"
  (cd "$top/frontend" && node names.mjs && npx vite build --outDir "$at/frontend/dist" --emptyOutDir > "$at/client.said" 2>&1) & page=$!
  python "$here/cores.py" "$at/compiled" > "$at/cores.said" & cores=$!
  wait $page || { tail -20 "$at/client.said"; echo "the client does not build"; exit 1; }
  wait $cores || { cat "$at/cores.said"; exit 1; }
  for part in src scripts docs data prompts; do [ ! -d "$top/$part" ] || cp -r "$top/$part" "$at/"; done
  for part in finance/art hearthstone/cards; do part=frontend/src/table/games/$part; [ ! -d "$top/$part" ] || { mkdir -p "$at/$part"; cp -r "$top/$part/." "$at/$part/"; }; done  # paintings the server hands out (SETS in src/server/pictures.py)
  cp -r "$at/compiled/." "$at/"
fi
[ -z "${BUILD:-}" ] || { echo "$at"; exit 0; }

stop "$port"
! curl -s -m 2 -o /dev/null "http://127.0.0.1:$port/" || { echo "port $port is somebody else's"; exit 1; }
was=$(cat "$H/serve/$port.at" 2> /dev/null || true)
[ ! -d "$was/frontend/dist/assets" ] || cp -rn "$was/frontend/dist/assets/." "$at/frontend/dist/assets/" 2> /dev/null || true  # a page still open asks for the files of its own build
echo "$at" > "$H/serve/$port.at"
cd "$at"
export HYPERDRAFT_PICTURES=${HYPERDRAFT_PICTURES:-$top} HYPERDRAFT_PICTURES_MADE=${HYPERDRAFT_PICTURES_MADE:-$H/pictures} HYPERDRAFT_TABLE_DIR=${MATCHES:-$H/matches}
setsid nohup python -m uvicorn src.server.main:socket_app --host 127.0.0.1 --port "$port" --log-level warning > "$H/serve/$port.log" 2>&1 < /dev/null &
echo $! > "$H/serve/$port.pid"
for _ in $(seq 90); do curl -sfm 3 -o /dev/null "http://127.0.0.1:$port/api/table/games" && { echo "http://127.0.0.1:$port serves $at"; exit 0; }; sleep 1; done
tail -20 "$H/serve/$port.log"; echo "it does not answer"; exit 1
