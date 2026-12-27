cd ~/wt/hints; export PYTHONPATH=.
( for g in clankers minecraft finance; do nice ~/venv/bin/python ~/lab/ask15b/best.py $g 170 2; done ) &
( for g in scp pokemon hearthstone; do nice ~/venv/bin/python ~/lab/ask15b/best.py $g 170 2; done ) & 
( for g in scp pokemon scp; do nice ~/venv/bin/python ~/lab/ask15b/best.py $g 170 $((3+RANDOM%90)); done ) & wait
