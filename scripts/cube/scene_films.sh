#!/bin/bash
# scene_films.sh NAME SIZE MOVES 'SCENE' [scene.py's other words...] [-- NAME SIZE MOVES 'SCENE' ...]   Builds this tree, serves it, and films set-up positions (scene.py), one after another.
#   scene_films.sh glance desk 1 "hand=['Doom Blade'], theirs=['Soul Warden'], colours='UB'" --line '["cast","c1","hand",["c50"],0,false,0]'
#   The sheets: ./shots/scene-NAME-SIZE/film-draft-SIZE/sheets
set -u
[ $# -ge 4 ] || { sed -n '2,4s/^# //p' "$0"; exit 1; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd) top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd) lead=$(cd "$(dirname "${BASH_SOURCE[0]}")/../table/lead" && pwd)
export MATCHES=${MATCHES:-${HANDS:-$HOME/hands}/m-films}
port=$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
"$lead/heavy.sh" "$lead/serve.sh" "$port" || exit 1
trap '"$lead/serve.sh" stop "$port"' EXIT
while [ $# -gt 0 ]; do
  name=$1 size=$2 moves=$3; shift 3; words=()
  while [ $# -gt 0 ] && [ "$1" != -- ]; do words+=("$1"); shift; done; [ $# -eq 0 ] || shift
  at=$top/shots/scene-$name-$size; mkdir -p "$at"
  id=$(cd "$top" && python scripts/cube/scene.py "${words[@]}" 2> "$at/laid") || { echo "=== $name: it does not stand"; cat "$at/laid"; continue; }
  (cd "$at" && MATCH=$id FILM=1 "$lead/heavy.sh" timeout 150 node "$lead/play.mjs" draft "$size" "$port" "$moves" > said 2>&1; python "$lead/sheet.py" "shots/film-draft-$size" >> said 2>&1; rm -rf "$at/film-draft-$size"; mv "shots/film-draft-$size" "film-draft-$size")
  echo "=== $name $size"; tail -n 8 "$at/said"
done
