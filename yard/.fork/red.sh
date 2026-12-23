# the game's regression test with the rule off (this copy only), then on
cp games/last-train/content/map.ts /tmp/fork-map.ts
sed -i 's/, between: "water"//' games/last-train/content/map.ts
node_modules/.bin/vitest run games/last-train/test/chart.test.ts --maxWorkers 2 2>&1 | tail -45 | cut -c1-200
cp /tmp/fork-map.ts games/last-train/content/map.ts
