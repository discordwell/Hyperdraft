cd ~/wt/hearthstone; F=$LEAD/bin/far
$F bash -c 'cd frontend; npx tsc --noEmit -p . | head; npx vitest run src/table 2>&1 | grep -E "×|FAIL|Tests|Error:" | head -20'
git diff frontend/src/table/kit/Choice.tsx > /tmp/hs/choice.patch; git apply -R /tmp/hs/choice.patch
$F bash -c 'cd frontend; npx vitest run src/table/Match.test.tsx 2>&1 | grep -E "×|FAIL|Tests" | head -20'
git apply /tmp/hs/choice.patch
