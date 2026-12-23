cd ~/wt/mend2-hearthstone
$LEAD/bin/far -w 3 bash -c "cd frontend && npx vitest run src/table/games/hearthstone 2>&1 | tail -40; npx tsc --noEmit -p . 2>&1 | head"
