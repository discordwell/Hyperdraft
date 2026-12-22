import sys,re
p='~/wt/minecraft/src/cards/minecraft/world.py'; s=open(p).read()
for line in sys.stdin.read().strip().split("\n"):
    a,b=line.split(" => "); assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(p,'w').write(s)
