#!/bin/bash
# check.sh <worker> [sha]: checks a COMMIT (not the live tree) on another machine: types, tests, the harness's play-through and the build, then a fight of act 3
# and the wiki opened in a browser from that build, which is made in development mode as the site makes it. All at once: about two and a half minutes.
#   <worker>  what ssh calls the machine             GAME     the folder under yard/games
#   SETUP     what puts node and pnpm on its path    SHOTS    where the two pictures land here (./shots unless you say otherwise): look at them
# It is one game's: the test player of act.ts, the names in stand.mjs and wikitry.mjs, and the piece of the still that is looked at (last lines) are HOLD FAST's.
here=$(cd "$(dirname "$0")" && pwd); [ -n "$1" ] && [ -n "$GAME" ] || { sed -n 2,6p "$here/check.sh"; exit 2; }
w=$1; sha=${2:-$(git rev-parse HEAD)}; S="ssh -o BatchMode=yes $w"; SETUP=${SETUP:-true}; SHOTS=${SHOTS:-$PWD/shots}
git -C "$(git rev-parse --show-toplevel)" archive "$sha" yard | $S "mkdir -p ~/w/check ~/results && cd ~/w/check && find yard -mindepth 1 -maxdepth 1 ! -name node_modules -exec rm -rf {} + 2>/dev/null; tar x 2>/dev/null; $SETUP; cd yard; pnpm install --frozen-lockfile --silent 2>&1 | tail -2"
scp -q "$here/act.ts" "$here/stand.mjs" "$here/wikitry.mjs" "$w:w/check/"
# The old site and the old pictures go first: a check must never be able to look at a build it did not make.
$S "$SETUP; cd ~/w/check/yard; T=node_modules/.bin/tsc; rm -rf ~/w/check/site; rm -f ~/w/check/f3.json ~/results/stand-f3.png ~/results/wikitry.png
( \$T -p games/$GAME | head -4; echo types-rules done ) & ( \$T -p games/$GAME/client | head -4; echo types-page done ) &
( node_modules/.bin/vitest run --project game --project game-isolated --maxWorkers 4 games/$GAME 2>&1 | grep -E 'FAIL|Tests|Test Files' | sort -u | head -60 ) &
( node ../act.ts \$PWD 14 f3 ~/w/check/f3.json >/dev/null 2>&1; [ -f ~/w/check/f3.json ] || node ../act.ts \$PWD 12 f3 ~/w/check/f3.json | cut -c1-90 ) &
( YARD_CHROME=/usr/bin/google-chrome CHROME=/usr/bin/google-chrome timeout 280 pnpm yard playable --game $GAME 2>&1 | grep -v '^\$\|^>\|WARN\|^$' | tail -9 ) &
( # The play-through builds into the same dist: when the two meet, this one fails and is made again.
for try in 1 2 3; do NODE_ENV=development node harness/bin/yard.ts shelf-build --game $GAME --out ~/w/check/site 2>&1 | tail -1; [ -f ~/w/check/site/index.html ] && break; sleep 5; done
( while [ ! -f ~/w/check/f3.json ]; do sleep 1; [ \$((k++)) -gt 90 ] && break; done; timeout 100 node ../stand.mjs \$PWD ~/w/check/site ~/results/stand ~/w/check/f3.json 2>&1 | tail -8 ) & ( timeout 60 node ../wikitry.mjs \$PWD ~/w/check/site ~/results/wikitry.png 2>&1 | tail -3 | sed 's/^/wiki /' ) & wait ) & wait"
mkdir -p "$SHOTS"; rm -f "$SHOTS/stand-f3.png"; scp -q "$w:results/stand-f3.png" "$SHOTS/" 2>/dev/null; scp -q "$w:results/wikitry.png" "$SHOTS/wiki.png" 2>/dev/null
echo "her body in the still: $(convert "$SHOTS/stand-f3.png" -crop 520x60+960+400 +repage -colorspace Gray -format "%[fx:standard_deviation>0.1?1:0]" info: 2>/dev/null | sed "s/^1$/there/;s/^0$/MISSING/")"
echo "checked $sha at $(date -u +%H:%M)"
