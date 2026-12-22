cd ~/wt/chair; export PYTHONPATH=~/tools/pypy/site; P=~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3
one() { $P scripts/yardstick.py finance "hard:$2" hard --seconds 280 --cores 2 > /tmp/chair/fin/d-$1.txt 2>&1; }
one a attack=0.4,health=0.2,borrowed=0,text=1.0,card=0.6,held=0.08,capital=0.5,danger=8 &
one b attack=0.3,health=0.1,borrowed=-0.1,text=1.2,card=0.4,held=0.0,capital=0.45,low=6,danger=5 &
one c capital=0.6,danger=10,text=1.2 &
wait; head -4 /tmp/chair/fin/d-?.txt; grep -h "a whole turn" /tmp/chair/fin/d-?.txt
