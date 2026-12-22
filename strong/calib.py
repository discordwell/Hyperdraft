"""what the harness said of the line that was played, against how the match ended, by game, from the Haiku and Opus records"""
import sys,json,re,glob,collections,os
D=os.path.expanduser('$LEAD/reports/strong/series/'); sys.argv=['x']
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
won={}
for l in open(D+'series.jsonl'):
    r=json.loads(l); won[(r.get('game'),r['model'],r['seed'],r['deck'])]=r['won']
acc=collections.defaultdict(lambda:collections.defaultdict(lambda:[0,0.0,0]))
for f in sorted(glob.glob(D+'*-*.jsonl')):
    b=os.path.basename(f); g=b.split('-')[0]; end=None; lines=[]; said=[]
    for what,tool,x in texts(f):
        if what=='back':
            found=re.findall(r'^\d+\.(?: WINS (\d+)% of (\d+) \(\+-(\d+)\))?(?: YOUR LINE)? (.*)\n\s+as moves: (.*)$',x,re.M)
            if found: lines=found
            if 'The match is over. You won' in x: end=1
            elif 'The match is over. You lost' in x: end=0
        elif what=='call' and tool=='play':
            mv=', '.join(m.strip().strip('`') for m in x.get('moves',[]) if isinstance(m,str))
            at=next((l for l in lines if l[4].strip()==mv),None)
            if at and at[0]: said.append(int(at[0]))
            lines=[]
    if end is None: continue
    for p in said: k=min(p//20,4); a=acc[g][k]; a[0]+=1; a[1]+=p/100; a[2]+=end
for g,bs in acc.items(): print(f'{g:12}',' | '.join(f'said {100*bs[k][1]/bs[k][0]:.0f} was {100*bs[k][2]/bs[k][0]:.0f} (n {bs[k][0]})' for k in sorted(bs)))
