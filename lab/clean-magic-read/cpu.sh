cd frontend; F="src/table/magic/board.test.tsx src/table/magic/fight.test.ts src/table/magic/told.test.ts src/table/games/mtg/layout.test.ts src/table/games/mtg/table.test.tsx src/table/games/draft/draft.test.tsx"
uptime
time npx vitest run $F --minWorkers=1 --maxWorkers=1 2>&1 | grep -E "Tests|Duration"
for f in $F; do echo $f; ( time npx vitest run $f --minWorkers=1 --maxWorkers=1 2>&1 | grep -E "Duration" ) 2>&1 | grep -E "Dur|user|real"; done
