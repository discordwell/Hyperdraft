cd ~/wt/mend2-kindling; . ~/venv/bin/activate
for g in "$@"; do timeout 900 nice -n 5 python ~/lab/lessons14/matrix.py $g 40 > ~/lab/lessons14/matrix-$g.txt 2>&1; done
