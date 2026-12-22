cd ~/wt/frame && . ~/venv/bin/activate; export PYTHONPATH=.
for s in 10 1 2 3; do for g in hearthstone pokemon mtg yugioh depths scp clankers finance minecraft kindling draft cats; do for l in regular hard; do echo $g $l $s; done; done; done | xargs -P 4 -L1 timeout 400 nice -n 5 python /tmp/pace/rec.py > /tmp/pace/rec.log 2>&1
