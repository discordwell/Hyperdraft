cd /tmp/fin; . ~/venv/bin/activate; export SNAP=v3
run() { python arena.py quick quick:never games=100 procs=1 "$@"; python arena.py quick quick:max games=50 procs=1 "$@"|sed -n 2p; python arena.py quick quick games=120 procs=1 cards=table "$@"; }
run CASH=5 CAPITAL=30 BAG=001123 > p4a.txt 2>&1 &
run CASH=5 CAPITAL=40 BAG=001123 > p4b.txt 2>&1 &
run CASH=5 CAPITAL=40 BAG=011223 > p4c.txt 2>&1 &
wait
