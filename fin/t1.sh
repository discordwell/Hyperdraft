cd /tmp/fin; . ~/venv/bin/activate; export P=1
S=from=due=.3,tomorrow=.35,card=1.1,held=.18,borrowed=.42
python tune.py quick 200 420 BORROW_NEW=False TAPE=days $S > tune_a.txt 2>&1 &
python tune.py quick 200 420 BORROW_NEW=True TAPE=days CASH=6 $S > tune_b.txt 2>&1 &
python tune.py quick 200 420 BORROW_NEW=False TAPE=days CASH=6 $S > tune_c.txt 2>&1 &
wait
