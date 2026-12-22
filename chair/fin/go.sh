cd ~/wt/chair
export PYTHONPATH=~/tools/pypy/site; P=~/tools/pypy/pypy3.10-v7.3.17-linux64/bin/pypy3
for i in 1 2 3; do $P /tmp/chair/fin/gen_fin.py /tmp/chair/fin/g.$i.jsonl $((i*7000000)) 200 & done; wait
$P /tmp/chair/fin/fit.py at,hp,debt,text,slips,tram,ins,n,fix,hand,held,hid,hidcost,cap,low,due,tom,credit,danger /tmp/chair/fin/g
