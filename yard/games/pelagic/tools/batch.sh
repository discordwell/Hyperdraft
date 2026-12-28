#!/bin/bash
# batch.sh : what a batch goes through before it lands: types, the rules, the page, the build, and a run walked by mouse. About five minutes at a low priority.
# From yard/, on a commit; change nothing under it meanwhile. Logs in out/batch/COMMIT/. The built page stays there as site/: look at it before it goes up.
# Then: git fetch, merge origin/yard-trunk, git push origin HEAD:yard-trunk HEAD:pelagic/main, and the PLAYABLE line in STATUS.
set -u
at=$(git rev-parse --short=10 HEAD) d=out/batch/$at
mkdir -p "$d"
for p in games/pelagic games/pelagic/skin games/pelagic/wiki games/pelagic/client games/pelagic/client/test games/pelagic/tools; do node_modules/.bin/tsc --noEmit --pretty false -p $p & done > "$d/types.log" 2>&1
wait
[ -s "$d/types.log" ] && { echo "types: not clean"; head -8 "$d/types.log"; exit 1; }
echo "$at types: clean"
nice -n 5 node_modules/.bin/vitest run --maxWorkers=2 games/pelagic/test > "$d/rules.log" 2>&1; echo "rules: $(grep -E '^ +Tests ' "$d/rules.log")"
(cd games/pelagic/client && nice -n 5 ../../../node_modules/.bin/vitest run --config vitest.config.ts --maxWorkers=3) > "$d/page.log" 2>&1; echo "page: $(grep -E '^ +Tests ' "$d/page.log")"
[ -e "$d/site/build.json" ] || nice -n 5 pnpm yard shelf-build --game pelagic --out "$d/site" > "$d/build.log" 2>&1 || { echo "build: failed"; tail -5 "$d/build.log"; exit 1; }
echo "build: $PWD/$d/site"
python3 -m http.server 5349 --bind 127.0.0.1 --directory "$d/site" > /dev/null 2>&1 &
served=$!
sleep 1
timeout 250 node --experimental-strip-types games/pelagic/client/test/turns.browser.ts --url http://127.0.0.1:5349/ --most 5000 > "$d/walk.log" 2>&1
kill "$served"
echo "walk: $(tail -1 "$d/walk.log")"
