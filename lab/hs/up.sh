#!/bin/bash
# builds and serves the scenes on 8211
cd ~/wt/hearthstone; $LEAD/bin/far bash -c "cd frontend && npx vite build 2>&1 | tail -1; pkill -f '[s]cenes.py 8211'; true"; $LEAD/bin/far -s ~/lab/hs -k python ~/lab/hs/scenes.py 8211 | tail -1
