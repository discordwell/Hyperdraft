cd ~/wt/kin/frontend && npx vitest run src/table/games/kindling/zz.test.ts 2>&1 | grep -v "^$" | cut -c1-330 | head -190
