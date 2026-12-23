#!/bin/bash
# check.sh <game> <run dir> "size mode level"...    Client tests, the lesson's test, a fresh build, and the page walks, one after another
g=$1; d=~/lab/lessons/$2; shift 2; mkdir -p $d; cd ~/wt/evening-frame
$LEAD/bin/far -w 1 python -m pytest -q tests/table/test_lessons.py -k "$g" 2>&1 | tail -3 > $d/pytest.log
[ -n "$TESTS" ] && $LEAD/bin/client-tests > $d/client.log 2>&1
$LEAD/bin/far-serve 1 8291 > $d/serve.log 2>&1
cd $d; for a in "$@"; do set -- $a; $LEAD/bin/far -w 1 -s ~/lab/lessons env WHY=1 LEVEL=$3 node ~/lab/lessons/teach.mjs $g $1 8291 $2 > $1-$2.log 2>&1 & done; wait; echo "checked $g"
