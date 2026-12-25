#!/bin/bash
# one core with four idle-turning processes of my own beside the page's tests
cd ~/wt/clean-frame/frontend
for i in 1 2 3 4; do timeout 400 taskset -c 0 python3 -c "while True: pass" & done
( time taskset -c 0 timeout 390 npx vitest run src/table/hands.test.tsx src/table/spends.test.tsx src/table/line.test.tsx src/table/foreseen.test.tsx src/table/said.test.tsx src/table/turn.test.tsx src/table/Lesson.test.tsx src/table/rehearse.test.tsx src/table/kit/kit.test.tsx --maxWorkers=1 --minWorkers=1 ) > /tmp/cf/stress.log 2>&1
kill $(jobs -p) 2>/dev/null; echo done >> /tmp/cf/stress.log
