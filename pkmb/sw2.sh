#!/bin/bash
# sw2.sh SPEC SECONDS DECK CHANGES.json : the swaps with bots that think, on all four workers; output at the end
cd $LAB; cp /tmp/pkmb/sw2.py scripts/ 2>/dev/null; mkdir -p /tmp/pkmb/sw; cp $4 /tmp/pkmb/sw/ch2.$3.json
for w in 1 2 3 4; do $LEAD/bin/far -w $w -s /tmp/pkmb/in -s /tmp/pkmb/sw $(for k in 0 1 2 3 4; do echo -b /tmp/pkmb/sw/o2.$3.$w.$k; done) python scripts/sw2.py /tmp/pkmb/sw/o2.$3.$w $1 $2 5 $3 /tmp/pkmb/sw/ch2.$3.json $((w*500)) > /tmp/pkmb/sw/log2.$3.$w 2>&1 & done; wait
python3 - $3 <<'P'
import json,glob,sys
t={}
for f in glob.glob(f"/tmp/pkmb/sw/o2.{sys.argv[1]}.*.*"):
    for n,r in json.load(open(f)).items():
        for o,(w,c) in r.items():
            x=t.setdefault(n,{}).setdefault(o,[0,0]); x[0]+=w; x[1]+=c
O=sorted({o for r in t.values() for o in r})
print(sys.argv[1].ljust(34)+"".join(o[:9].rjust(10) for o in O)+"       all      n")
for n,r in t.items(): print(n.ljust(34)+"".join(f"{100*r[o][0]/max(1,r[o][1]):.0f}/{r[o][1]}".rjust(10) for o in O)+f"{sum(100*w/c for w,c in r.values())/len(r):.1f}".rjust(10)+f"{sum(c for _,c in r.values())}".rjust(7))
P
