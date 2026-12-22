cd /tmp/fin
for r in "BORROW_NEW=False TAPE=flat" "BORROW_NEW=False TAPE=days" "BORROW_NEW=True TAPE=flat" "BORROW_NEW=True TAPE=days"; do
python arena.py quick quick:never games=120 procs=3 $r
python arena.py quick quick:max games=60 procs=3 $r | head -2
done
