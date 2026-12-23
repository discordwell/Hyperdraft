#!/bin/bash
# builds and serves the scenes of this mend on machine 1
cd ~/wt/mend2-hearthstone; F=$LEAD/bin/far
$F -w 1 bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cenes.py 8391'; true"; $F -w 1 -s ~/lab/mend2-hs -k python ~/lab/mend2-hs/scenes.py 8391 | tail -2
