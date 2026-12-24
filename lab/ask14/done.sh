#!/bin/bash
# done.sh game "news" "Title" test files…   label, score, news, tests, commit, land
cd ~/lab/ask14; P=~/venv/bin/python; g=$1; shift; n=$1; shift; t=$1; shift
$P label.py $g; $P score.py before $g | head -1; $P score.py now $g; ./news.sh $g "$n"
cd ~/wt/wiki-frame
timeout 580 $P -m pytest -q -n 4 tests/wiki/test_asked.py tests/table/test_wikis.py "$@" 2>&1 | grep "^E  \|passed\|failed" | head -20 | tee /tmp/ask-tests
grep -q failed /tmp/ask-tests && exit 1
(cd frontend; npx vitest run src/shelf 2>&1 | grep Tests)
git add -A; git commit -qm "$t: the wiki answers what people ask in their own words"
timeout 590 $LEAD/bin/land "$t: the wiki answers what people ask in their own words" 2>&1 | grep -i "error\|fail\|not" | grep -v "^\*\*" | head -5 | cut -c1-200
git rev-parse HEAD origin/cards/main
