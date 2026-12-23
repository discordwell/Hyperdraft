cd frontend; for i in 1 2 3 4; do npx vitest run --testTimeout=60000 src/table/games/pokemon/pull.test.tsx -t "stays foreseen" 2>&1 | grep -E "Tests  |^\+  |^-  "; done
