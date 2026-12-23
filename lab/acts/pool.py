"""pool.py GAME LEVEL(hard|quick|regular) [--top 12] [--names a,b] : other labs' rows. Per deck-card: won with it in the first hand (or drawn, *) against without, and share of the matches it was drawn in which it was used."""
import json,glob,os,math,sys,argparse
from collections import defaultdict
q=argparse.ArgumentParser(); q.add_argument('game'); q.add_argument('level'); q.add_argument('--top',type=int,default=12); q.add_argument('--names',default=''); q.add_argument('--all',action='store_true'); q.add_argument('--used',type=float,default=0); o=q.parse_args()
H=os.path.expanduser('~')
def rd(*ps):
    for p in ps:
        for f in sorted(glob.glob(p.replace('~',H))):
            if '.part.' in f: continue
            for l in open(f):
                try: yield json.loads(l)
                except Exception: pass
def rows():
    g=o.game; L=o.level
    if g=='clankers':
        for r in rd('~/lab/clankers-even/out/*.jsonl'):
            lv=str(r.get('level')); k='hard' if lv.startswith('hard') else 'regular' if 'regular' in lv else 'quick'
            if k==L and r.get('keep') and r['w'] in(0,1): yield (r['a'],r['b']),r['w'],[set(x) for x in r['keep']],[set(x) for x in r['seen']],[set(x) for x in r['played']]
    if g=='finance':
        for r in rd('/tmp/finopen/out/h-*.jsonl','/tmp/finopen/out/t[0-9].jsonl','/tmp/finopen/out/r-s*.jsonl','/tmp/finopen/out/cf1.jsonl'):
            lv=str(r.get('level')); k='hard' if lv.startswith('hard') else 'regular'
            if k==L and r.get('kept') and r['w'] in(0,1): yield (r['a'],r['b']),r['w'],[set(x) for x in r['kept']],[set(x) for x in r['seen']],[set(x) for x in r['played']]
    if g=='hearthstone':
        for r in rd('~/lab/nine-even/out/*.jsonl'):
            lv=str(r.get('level')); k='hard' if lv.startswith('hard') else 'regular' if lv.startswith('regular') else lv
            if k==L and r.get('keep') and r['w'] in(0,1): yield (r['a'],r['b']),r['w'],[set(x) for x in r['keep']],None,[set(x) for x in r['used']]
    if g=='pokemon':
        for r in rd('~/lab/pokemon-even/out/*.jsonl'):
            lv=str(r.get('level')); k='hard' if lv.startswith('hard') else 'regular'
            if k==L and r['w'] in(0,1): yield (r['a'],r['b']),r['w'],None,[set(x) for x in r['seen']],[set(x) for x in r['did']]
    if g=='depths':
        for r in rd('/tmp/evendepths/out/*.jsonl'):
            lv=str(r.get('level')); k='regular' if lv.startswith('reg') else 'hard'
            if k==L and r['winner'] in(0,1): yield tuple(r['decks']),r['winner'],None,[set(x) for x in r['drawn']],[set(x) for x in r['used']]
    if g=='yugioh':
        for r in rd('~/lab/ygo/even/out/p[4-9].jsonl','~/lab/ygo/even/out/p1[0-2].jsonl','~/lab/ygo/even/out/r_*.jsonl'):
            lv=str(r.get('level')); k='hard' if lv.startswith('hard') else 'regular'
            if k==L and r['w'] in(0,1) and 'hand' in r and 'used' in r: yield (r['a'],r['b']),r['w'],[set(x) for x in r['hand']],[set(x) for x in r['seen']],[{y[0] for y in x} for x in r['used']]
    if g=='mtg':
        for r in rd('~/lab/mtg-design/out/*.jsonl'):
            if r.get('w') in(0,1) and 'casts' in r and 'seen' in r: yield (r['a'],r['b']),r['w'],None,[set(x) for x in r['seen']],[set(x) for x in r['casts']]
        for r in rd('/tmp/mtgb/f/*.jsonl'):
            if r.get('win') in(0,1) and r.get('A')=='hard' and r.get('B')=='hard' and 'casts' in r and 'seen' in r: yield (r['a'][:24],r['b'][:24]),r['win'],None,[set(x) for x in r['seen']],[set(x) for x in r['casts']]
    if g=='draft':
        for r in rd('/tmp/db/out/*.jsonl'):
            lv=r.get('levels') or ['?']; k='hard' if lv[0].startswith('hard') and lv[1].startswith('hard') else 'regular' if lv==['regular','regular'] else 'x'
            if k==L and r.get('won') in(0,1) and r.get('drew') and r.get('order'): yield tuple(r['pairs']),r['won'],[set(x[:7]) for x in r['order']],[set(x) for x in r['drew']],[{y[0] for y in x} for x in r['cast']]
B=defaultdict(lambda:[0,0]); W=defaultdict(lambda:[0,0]); U=defaultdict(lambda:[0,0]); X=defaultdict(lambda:[[0,0],[0,0]]); n=0
for D,w,hand,seen,used in rows():
    n+=1
    for s in (0,1):
        d=D[s] if o.game!='draft' or not o.all else 'all'; x=w==s; B[d][0]+=x; B[d][1]+=1
        base=hand[s] if hand else seen[s]
        for c in base: W[d,c][0]+=x; W[d,c][1]+=1
        for c in (seen[s] if seen else base):
            u=c in used[s]; U[d,c][0]+=1; U[d,c][1]+=u; z=X[d,c][0 if u else 1]; z[0]+=x; z[1]+=1
print(o.game,o.level,n,'matches',{d:f'{100*a/b:.0f}/{b}' for d,(a,b) in B.items()})
out=[]
for (d,c),(w,m) in W.items():
    b,t=B[d]
    if m<40 or t-m<40: 
        if not o.names or m<20: continue
    p=w/m;q_=(b-w)/max(1,t-m); se=math.sqrt(p*(1-p)/m+q_*(1-q_)/max(1,t-m)); out.append((p-q_,se,d,c,m,p,q_))
out.sort(key=lambda z:-z[0]); nm=set(filter(None,o.names.split(',')))
P=lambda z:f'{100*z[0]/z[1]:.0f}/{z[1]}' if z[1] else '-'
sel=[z for z in out if z[3] in nm] if nm else [z for z in out if U[z[2],z[3]][1]>=o.used*U[z[2],z[3]][0]] if o.used else out[:o.top]+out[-o.top//2:]
for z in sel:
    u=U[z[2],z[3]]; a,b=X[z[2],z[3]]
    print(f'{z[2][:16]:16} {z[3][:28]:28} {"first hand" if o.game not in("pokemon","depths","mtg") else "drawn"} {100*z[0]:+5.1f} +-{200*z[1]:4.1f} ({z[4]}) won {100*z[5]:.0f}  used in {100*u[1]/max(1,u[0]):3.0f}% of {u[0]}; won used {P(a)} not {P(b)}')
