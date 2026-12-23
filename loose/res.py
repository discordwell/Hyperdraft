import re
p='~/wt/chair/frontend/src/table/games/finance/sound.ts'; s=open(p).read()
bl=re.findall(r"<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/cards/main\n",s,re.S)
assert len(bl)==2
def ln(b,k): return next(l for l in b.split('\n') if l.strip().startswith(k+':'))+'\n'
new=[ln(bl[0][1],'graze')+ln(bl[0][0],'hit'), ln(bl[1][0],'block')+ln(bl[1][0],'blocked')+ln(bl[1][1],'fall')]
it=iter(new); s=re.sub(r"<<<<<<< HEAD\n.*?>>>>>>> origin/cards/main\n",lambda m:next(it),s,flags=re.S)
open(p,'w').write(s)
