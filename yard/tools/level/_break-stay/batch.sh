#!/bin/bash
# batch.sh JOBS OUT: runs each line of JOBS (the arguments of stay.ts) and keeps what it says in OUT, three side by side.
# A line whose answer is there already is left out, so a batch that was stopped goes on where it stood.
cd "$(dirname "$0")/../../.." || exit 1
jobs=$1 out=$2
mkdir -p "$out"
one() {
  name=$(printf '%s' "$1" | tr ' :=' '___')
  [ -s "$2/$name.txt" ] && exit 0
  # shellcheck disable=SC2086
  timeout 280 node tools/level/_break-stay/stay.ts $1 > "$2/$name.part" 2>&1 && mv "$2/$name.part" "$2/$name.txt"
}
export -f one
grep -v '^#' "$jobs" | tr '\n' '\0' | xargs -0 -P 3 -I{} bash -c 'one "$1" "$2"' _ {} "$out"
ls "$out" | wc -l
