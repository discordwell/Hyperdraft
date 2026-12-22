cd /tmp/fin; . ~/venv/bin/activate; export SNAP=v1
export SNAP=v1
run() { # name file rules
 W=$(grep BEST $2 | cut -d' ' -f2); shift 2
 python arena.py quick:$W quick:never:$W games=100 procs=1 "$@"; python arena.py quick:$W quick:max:$W games=40 procs=1 "$@" | sed -n 2p
 python arena.py quick:$W quick:$W games=80 procs=1 "$@"
}
run a tune_a.txt BORROW_NEW=False TAPE=days > p2a.txt 2>&1 &
run b tune_b.txt BORROW_NEW=True TAPE=days CASH=6 > p2b.txt 2>&1 &
run c tune_c.txt BORROW_NEW=False TAPE=days CASH=6 > p2c.txt 2>&1 &
wait
run a tune_a.txt BORROW_NEW=False TAPE=flat > p2d.txt 2>&1 &
run b tune_b.txt BORROW_NEW=True TAPE=flat CASH=6 > p2e.txt 2>&1 &
run b tune_b.txt BORROW_NEW=True TAPE=days CASH=4 > p2f.txt 2>&1 &
wait
