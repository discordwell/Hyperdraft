#!/bin/bash
# batch.sh : what one batch of changes goes through before it lands: types, the build, the tests of the rules and of the page, whole runs played through. About ten minutes at a low priority.
# Run it in yard/, on a commit. SITE=folder: the build is laid over it as soon as it is there (what the players' seats are served). Leaves its logs in out/batch/COMMIT/.
# While it runs, change nothing under it: it would play an old page by new rules. Then: pnpm yard land --game moult --to yard-trunk -m "..."
set -u
cd "$(dirname "$0")/../../.."
at=$(git rev-parse --short=10 HEAD) d=out/batch/$at
mkdir -p "$d"
for p in games/moult games/moult/client games/moult/client/test; do node_modules/.bin/tsc --noEmit -p $p & done > "$d/types.log" 2>&1
wait
[ -s "$d/types.log" ] && { echo "types: not clean"; head -8 "$d/types.log"; exit 1; }
echo "$at types: clean"
nice -n 5 pnpm -s client:build --game moult > "$d/build.log" 2>&1 || { echo "build: failed"; tail -5 "$d/build.log"; exit 1; }
[ -z "${SITE:-}" ] || cp -r packages/shell/dist/moult/. "$SITE/"
echo "build: there"
nice -n 10 node_modules/.bin/vitest run games/moult/test > "$d/rules.log" 2>&1; echo "rules: $(grep -E '^ +Tests ' "$d/rules.log")"
nice -n 10 node_modules/.bin/vitest run --config games/moult/client/vitest.config.ts > "$d/page.log" 2>&1; echo "page: $(grep -E '^ +Tests ' "$d/page.log")"
nice -n 10 pnpm -s yard playable --game moult > "$d/playable.log" 2>&1; echo "playable: exit $?"; tail -4 "$d/playable.log" | cut -c1-300
