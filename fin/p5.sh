cd /tmp/fin; . ~/venv/bin/activate; export SNAP=v4
case $1 in
a) python arena.py quick quick games=300 procs=1 cards=table;;
b) python arena.py quick quick:never games=100 procs=1; python arena.py quick quick:max games=60 procs=1;;
c) python arena.py hard hard games=60 procs=1 cards=table;;
esac > p5$1.txt 2>&1
