"""var.py BASE file.py [names]: snapshots cc/NAME = cc/BASE with replacements in cards.py / decks.py"""
import sys,shutil,runpy
base,V=sys.argv[1],runpy.run_path(sys.argv[2])['V']
for name,subs in V.items():
    if sys.argv[3:] and name not in sys.argv[3:]: continue
    d='/tmp/kinb/cc/'+name; shutil.rmtree(d,ignore_errors=True); shutil.copytree('/tmp/kinb/cc/'+base,d)
    for a,b in subs:
        for f in('cards.py','decks.py'):
            p=d+'/src/cards/kindling/'+f; s=open(p).read()
            if a in s: assert s.count(a)==1,(name,a); open(p,'w').write(s.replace(a,b)); break
        else: raise SystemExit(f'{name}: not found {a}')
    print(name)
