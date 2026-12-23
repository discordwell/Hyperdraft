#!/bin/bash
# go.sh desk|phone <scene> <rate> <act>...  films the acts on machine 3 and lays them out; sheets in the worktree's shots/act-<scene>-<size>/sheets
cd ~/wt/mend2-hearthstone; rm -rf shots/act-$2-$1
$LEAD/bin/far -w 3 -s ~/lab/hs-polish bash -c "FOR=$FOR node ~/lab/hs-polish/act.mjs 8391 $* && ~/venv/bin/python ~/tools/sheet.py shots/act-$2-$1 --every ${EVERY:-45} --cols ${COLS:-5}"
