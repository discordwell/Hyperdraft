#!/bin/bash
# films.sh GAME "WHAT SIZE [MOVES] [SEED] [DECK] [FOE'S DECK]" ...   Builds this tree, serves it for as long as it takes, films it, and lays every film out as sheets.
#   WHAT   door: from the door on, with the press on Regular · mid: a match from its first turn · won, lost: the last turn of a match, the last page and the press on Again
#   SIZE   desk · side (a phone held sideways) · phone
#   films.sh depths "door desk 12" "won side" "mid desk 20 11 carrier deep"      a deck whose name has a space: Quick_Money
# Three at a time. The sheets: ./shots/WHAT-SIZE-SEED/film-GAME-SIZE/sheets, the single pictures beside them in frames/; what play.mjs and sheet.py said: ./shots/WHAT-SIZE-SEED/said.
#   AT=8410        films what is served there already and builds nothing          LEVEL=hard, WORDS=1: see play.mjs
set -u
[ $# -ge 2 ] || { sed -n '2,8s/^# //p' "$0"; exit 1; }
here=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd) top=$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)
game=$1; shift; port=${AT:-}
if [ -z "$port" ]; then
  port=$(python3 -c 'import socket; s = socket.socket(); s.bind(("127.0.0.1", 0)); print(s.getsockname()[1])')
  export MATCHES=${HANDS:-$HOME/hands}/m-films; mkdir -p "$MATCHES"
  "$here/heavy.sh" "$here/serve.sh" "$port" || exit 1
  trap '"$here/serve.sh" stop "$port"' EXIT
else export MATCHES=${MATCHES:-${HANDS:-$HOME/hands}/matches}; fi
one() {
  read -r what size moves seed deck foe <<< "$1"; deck=${deck//_/ } foe=${foe//_/ }; local at=$top/shots/$what-$size-${seed:-7}; mkdir -p "$at"; cd "$at" || return
  local more=()
  case $what in
  door) more=(DOOR=1);;
  won | lost)
    local ends=(); [ "$what" = won ] || ends+=(--lost); [ -z "${deck:-}" ] || ends+=(--decks "$deck,$foe"); [ -z "${seed:-}" ] || ends+=(--seed "$seed")
    local id; id=$(cd "$top" && python scripts/table/lead/near_end.py "$game" "${ends[@]}") || { echo "$what $size: $id"; return; }
    echo "$id" > laid; more=(MATCH="${id%% *}"); moves=${moves:-40};;
  esac
  env "${more[@]}" FILM=1 timeout 280 node "$here/play.mjs" "$game" "$size" "$port" "${moves:-14}" "${seed:-7}" ${deck:+"$deck"} ${foe:+"$foe"} > said 2>&1
  python "$here/sheet.py" "shots/film-$game-$size" >> said 2>&1; rm -rf "$at/film-$game-$size"; mv "shots/film-$game-$size" "film-$game-$size" 2> /dev/null  # else the new one lands inside the old one, and the old one is looked at
  echo "=== $what $size: ${at#"$top/"}/film-$game-$size/sheets"; cat said
}
for film in "$@"; do (HEAVY_IN='' exec 7> /dev/null; "$here/heavy.sh" bash -c "$(declare -f one); here='$here' top='$top' game='$game' port='$port'; one \"\$1\"" _ "$film") & done; wait $(jobs -p)
