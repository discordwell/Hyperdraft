#!/bin/bash
# cmp.sh A B: two benches of each.txt card by card: gain now (gain before | price).
cd ~/moth-notes/cards-tools; node calib.ts $1 > /tmp/ca.txt; node calib.ts $2 > /tmp/cb.txt
python3 - <<'PY'
def rd(p):
    d={}
    for l in open(p):
        t=l.split()
        if 'gain' in t and '.' in t[0] and t[0]!='mean': d[t[0]]=(float(t[2]),float(t[4]))
    return d
a,b=rd('/tmp/ca.txt'),rd('/tmp/cb.txt')
plans={}
for k in b: plans.setdefault(k.split('.')[0],[]).append(k)
for p,ks in plans.items():
    print(p,'  '.join(f"{k.split('.')[1]} {b[k][0]:+.1f}({a.get(k,(0,0))[0]:+.1f}|{b[k][1]:.0f})" for k in sorted(ks,key=lambda k:-b[k][0])))
PY
tail -1 /tmp/cb.txt; grep "^\(glow\|guard\|ash\|brine\|tide\|wing\) " $2
