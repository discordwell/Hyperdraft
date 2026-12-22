cd /tmp/fin; . ~/venv/bin/activate; export SNAP=v2
run() { python arena.py quick quick:never games=100 procs=1 "$@"; python arena.py quick quick:max games=50 procs=1 "$@"|sed -n 2p; python arena.py quick quick games=120 procs=1 cards=table "$@"; }
run CASH=5 CAPITAL=30 BAG=001123 > p3a.txt 2>&1 &
run CASH=5 CAPITAL=40 BAG=001123 > p3b.txt 2>&1 &
run CASH=5 CAPITAL=40 BAG=011223 > p3c.txt 2>&1 &
wait
run CASH=6 CAPITAL=40 BAG=001123 > p3d.txt 2>&1 &
run CASH=4 CAPITAL=40 BAG=001123 > p3e.txt 2>&1 &
run CASH=5 CAPITAL=40 BAG=001112 > p3f.txt 2>&1 &
wait
