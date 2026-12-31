[ "$(uname)" = Linux ] || exit 75
cd yard && pnpm install --frozen-lockfile --prefer-offline > /dev/null 2>&1
case "$1" in
 types) for f in games/only-skating games/only-skating/client packages/run packages/shell packages/players packages/wiki; do node node_modules/typescript/bin/tsc -p $f --noEmit 2>&1 | head -4; done; echo "types read";;
 rules) node_modules/.bin/vitest run --project game --project game-isolated --tags-filter '!sweep' games/only-skating/test 2>&1 | grep -E "×|Tests|FAIL|rror" | head -14;;
 page) node_modules/.bin/vitest run --config games/only-skating/client/vitest.config.ts 2>&1 | grep -E "×|Tests|FAIL|rror" | head -14;;
 plays) node harness/bin/yard.ts playable --game only-skating --out /tmp/p.json 2>&1 | tail -8 | cut -c1-600;;
esac
