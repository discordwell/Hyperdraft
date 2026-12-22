cd ~/wt/evening-frame/frontend
npx tsc --noEmit -p . | head -5
npx vitest run src/table/Match.test.tsx 2>&1 | grep -E "FAIL|Test Files|Tests |×|Error:" | tail -8
cp src/table/play.tsx /tmp/play.keep
sed -i "s/const itself = kept || dataset(target, 'hand') !== null;/const itself = kept;/" src/table/play.tsx
echo "--- without the mend"; npx vitest run src/table/Match.test.tsx -t "the card that was touched" 2>&1 | grep -E "FAIL|Tests |×" | tail -8
cp /tmp/play.keep src/table/play.tsx
