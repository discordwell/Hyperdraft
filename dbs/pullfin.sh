#!/bin/bash
for x in "1 ug1" "4 ug4" "1 ub1" "2 ub2" "3 ub3" "4 u4" "1 u1b" "2 u2b" "3 u3b"; do set -- $x; scp -q -F $WORKERS worker$1:/tmp/db/out/$2.jsonl /tmp/db/out/$2.jsonl 2>/dev/null; done
cd ~/wt/draft-balance; . ~/venv/bin/activate; python /tmp/dbs/clean.py $(ls /tmp/db/out/ub?.jsonl /tmp/db/out/ug?.jsonl /tmp/db/out/u4.jsonl /tmp/db/out/u?b.jsonl 2>/dev/null)
python - <<'P'
import json
o=open('/tmp/db/out/final.jsonl','w'); n=0
import glob
for f in ['rh7keep','rh8wb','rh8c','rh9w','rh9o','u1','u4','ub1','ub2','ub3','ug1','ug4']:
    try: L=open(f'/tmp/db/out/{f}.jsonl')
    except OSError: continue
    for l in L:
        try: m=json.loads(l)
        except Exception: continue
        if 'UG' in m['pairs'] and not f.startswith('ug'): continue
        if {'UB','UR'}&set(m['pairs']) and not f.startswith('u') or (f in('u1','u4') and {'UB','UR'}&set(m['pairs'])): continue
        o.write(json.dumps(m)+'\n'); n+=1
print('final',n)
P
