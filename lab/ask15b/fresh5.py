"""fresh5.py: round 5, twelve a game, written after everything else and tuned for nothing: the honest number"""
import sys,pathlib; from lib import *
R=sys.argv.pop(1)
for g in sys.argv[1:] or G:
    qs=(L/f'f{R}/{g}.txt').read_text().strip().split('\n'); e=wiki('now',g); s=said(e); print('==',g)
    for i,(q,f) in enumerate(zip(qs,search([(e,qs)])[0]),1):
        print(f"{i} {q}")
        for j,z in enumerate(f[:3]):
            a,b=s.get(z,(z,'')); print(f"   {j+1} {a} -- {b[:230 if j==0 else 0]}")
        if not f: print('   NOTHING')
