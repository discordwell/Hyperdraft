"""scr.py deck name...: wins of one deck in each run, by opponent"""
import json,sys,glob,collections
for n in sys.argv[2:]:
    W=collections.defaultdict(lambda:[0,0]); t=[0,0]; f=[0,0]; T=[]; cast=collections.Counter()
    for p in glob.glob(f'/tmp/mtgb/out/{n}.*.out'):
        for l in open(p):
            if not l.startswith('{"k"'): continue
            r=json.loads(l)
            if r['win'] is None or sys.argv[1] not in r['a']+r['b']: continue
            me=0 if sys.argv[1] in r['a'] else 1; o=(r['a'],r['b'])[1-me]; L=r['win']!=me; W[o[:18]][L]+=1; t[L]+=1; T.append(r['turns']); cast.update(r['casts'][me])
    N=max(1,sum(t)); print(n,t,f"{100*t[0]/N:.0f}%",{k:f"{a}-{b}" for k,(a,b) in W.items()}); 
    if N>1: print('    ',{k:round(v/N,2) for k,v in cast.most_common()})
