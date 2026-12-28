#!/bin/bash
# story.sh GAME OUT [regular|hard] [SITE]: every story page of a game, off the live page: the opening, each act's end, the won and the lost end. Two browsers at a time, some ten minutes.
# Into OUT/GAME: the pictures (NAME-NN.jpg, and NAME-NN-p.jpg without a letter) and OUT/GAME.list, one line a picture, for lay.py. Run from anywhere; needs `pnpm install` done in yard/.
# SHARP=0.4 before it draws Only Skating's painted stage coarser, for a machine without a graphics card.
# The lost end is there only for games of the core: HOLD FAST, PONDEROUS and Put It Down have a player of their own, and ends.ts does not know them.
set -u
[ $# -ge 2 ] || { sed -n 2,5p "$0"; exit 2; }
game=$1; mkdir -p "$2"; out=$(cd "$2" && pwd); level=${3:-regular}; site=${4:-https://hyperdraft.discordwell.com/roguelike}
cd "$(dirname "$0")/../.." || exit 1
run() { node --experimental-strip-types --disable-warning=ExperimentalWarning "$@"; }
saves=$out/$game.saves; mkdir -p "$saves"; seed=1; export SKILL=greedy
case $game in
  viviston|broadside|put-it-down) ;;
  *) run tools/story/ends.ts "$game" "$saves" "$level" 1 "${RUNS:-30}" greedy || exit 1 # one card at a time: half a minute a run, where the strong player takes a quarter of an hour
     [ -f "$saves/$game-won.json" ] || { SKILL=expert; run tools/story/ends.ts "$game" "$saves" "$level" 1 "${RUNS:-30}" || exit 1; [ -f "$saves/$game-won.json" ] || SKILL=greedy; }
     for end in won lost; do [ -f "$saves/$game-$end.json" ] && { seed=$(sed -n 's/.*"seed":\([0-9]*\).*/\1/p' "$saves/$game-$end.json" | head -1); break; }; done ;;
esac
run tools/story/acts.ts "$game" "$saves" "$level" "$seed" || exit 1
export KEYS=$saves/$game-keys.json
stages=(open)
for s in act1 act2 act3 end lost; do [ -f "$saves/$game-$s.json" ] && stages+=("$saves/$game-$s.json"); done
printf '%s\n' "${stages[@]}" | xargs -P 2 -I{} node --experimental-strip-types --disable-warning=ExperimentalWarning tools/story/pictures.ts "$site" "$out" "$game" "$seed" "$level" {}
for p in "$out/$game"/*.jpg; do n=$(basename "$p" .jpg); case $n in *-p|*-stopped) ;; *) grep -hm1 "^$n (" "$out/$game"/*.txt | sed 's/^\([^ ]*\) (\([^)]*\)).*/\1 | \2/' ;; esac; done > "$out/$game.list"
echo "$(wc -l < "$out/$game.list") pictures; choose and name them in $out/$game.list, then: python3 yard/tools/story/lay.py $out/$game $out/$game.list FOLDER"
grep -H "STOPPED\|PAGE ERROR\|took no press" "$out/$game"/*.txt || true
