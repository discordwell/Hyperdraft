cd ~/wt/frame && . ~/venv/bin/activate; export PYTHONPATH=.
(for s in 10 1; do for l in regular hard; do echo mtg $l $s; done; done; for s in 4 5; do for g in mtg cats yugioh depths scp clankers minecraft kindling hearthstone pokemon draft; do for l in hard regular; do echo $g $l $s; done; done; done) | xargs -P 3 -L1 timeout 400 nice -n 5 python /tmp/pace/rec.py > /tmp/pace/rec2.log 2>&1
