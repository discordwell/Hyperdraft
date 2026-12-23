import json, collections, sys, os
D=["Bull Run","Bear Raid","Old Money","Vulture Fund","Quick Money","The Deep End"]
def tab(files, skip=lambda r, f: False, title=''):
    t=collections.defaultdict(lambda:[0,0]); fi=[0,0]
    for f in files:
        if not os.path.exists(f'/tmp/fineven/out/{f}.jsonl'): continue
        for r in map(json.loads,open(f'/tmp/fineven/out/{f}.jsonl')):
            if 'err' in r or r['w'] is None or skip(r,f): continue
            t[r['a'],r['b']][0]+=r['w']==0; t[r['a'],r['b']][1]+=1; t[r['b'],r['a']][0]+=r['w']==1; t[r['b'],r['a']][1]+=1; fi[0]+=r['w']==r['first']; fi[1]+=1
    print(title, fi[1], f'matches; who begins {fi[0]/max(1,fi[1]):.2f}')
    for a in D: print(f'{a:14}', ' '.join(f'{100*t[a,b][0]/max(1,t[a,b][1]):4.0f}/{t[a,b][1]:<3}' if a!=b else '   -    ' for b in D), f' {100*sum(t[a,b][0]/max(1,t[a,b][1]) for b in D if b!=a)/5:.1f}')
    dev=[abs(t[a,b][0]/max(1,t[a,b][1])-.5) for i,a in enumerate(D) for b in D[i+1:]]; print(f'mean distance from even {100*sum(dev)/15:.1f}, worst {50+100*max(dev):.0f}')
tab(['gp1','gp2'], title='g2 (what landed, new Groundhog)')
tab(['hp1','hp2','hp3','gp1','gp2'], title='P1, all, either Groundhog')
tab(['hp1','hp2','hp3','gp1','gp2'], lambda r,f: f[0]=='h' and 'Bull Run' in (r['a'],r['b']), title='as landed: Bull Run only with the new Groundhog, the others all')
tab(['gr1'], title='Regular as landed')
