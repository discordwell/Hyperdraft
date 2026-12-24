import json,sys,subprocess
sys.path.insert(0,'~/lab/ask14'); import run; from label import names
for g in sys.argv[1:]:
    e=run.wiki('now',g); n=names(e)
    print('##',g); print(' | '.join(x for x in dict.fromkeys(n.values()) if x and ('?' in x)))
