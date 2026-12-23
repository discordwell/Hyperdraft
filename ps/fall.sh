cd ~/wt/mend2-hearthstone; F=$LEAD/bin/far
$F -w 3 bash -c "cd frontend && npx vitest run src/table/games/hearthstone 2>&1 | tail -30; npx tsc --noEmit -p . 2>&1 | head"
cp frontend/src/table/games/hearthstone/Fall.tsx /tmp/ps/Fall.new; git show HEAD:frontend/src/table/games/hearthstone/Fall.tsx > frontend/src/table/games/hearthstone/Fall.tsx
$F -w 3 bash -c "cd frontend && npx vitest run src/table/games/hearthstone/Fall.test.ts 2>&1 | grep -E 'Assertion|✓|×|Tests'"
cp /tmp/ps/Fall.new frontend/src/table/games/hearthstone/Fall.tsx; echo done
