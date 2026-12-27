cd ~/wt/wiki-frame; . ~/venv/bin/activate
for g in ${@:-cats clankers depths draft finance hearthstone kindling minecraft mtg pokemon scp yugioh}; do (timeout 900 python scripts/table/ends.py $g 1 frontend/src/table/recorded/middle ${SEED:-3} --middle 2>&1 | tail -3) & [ $(jobs -r | wc -l) -ge 4 ] && wait -n; done; wait; ls -la frontend/src/table/recorded/middle
