"""what following a line, and what an own move, did to the chance told at the next move; by game, Haiku's records.
And how often the own line had been weighed (think/YOUR LINE)."""
import sys,re,glob,os,collections,statistics as S
exec(open(os.path.expanduser('$LEAD/reports/strong/follow.py')).read().split('for rec in sys.argv')[0])
D=os.path.expanduser('$LEAD/reports/strong/series-hearthstone/'); acc=collections.defaultdict(list)
for f in sorted(glob.glob(D+(sys.argv[1] if len(sys.argv)>1 else '*-haiku-31*.jsonl'))):
    b=os.path.basename(f); g,seed=b.split('-')[0],int(b.split('-')[2]); lines=[]; wait=None
    for what,tool,x in texts(f):
        if what=='back':
            found=re.findall(r'^\d+\.(?: WINS (\d+)% of (\d+) \(\+-(\d+)\))?(?: YOUR LINE)? (.*)\n\s+as moves: (.*)$',x,re.M)
            end=1.0 if 'The match is over. You won' in x else 0.0 if 'The match is over. You lost' in x else None
            now=end if end is not None else int(found[0][0])/100 if found and found[0][0] else None
            if now is not None and wait: acc[g,wait[1]].append(now-wait[0]); wait=None
            if found: lines=found
        elif what=='call' and tool=='play':
            mv=', '.join(m.strip().strip('`') for m in x.get('moves',[]) if isinstance(m,str))
            if lines and lines[0][0]:
                at=next((l for l in lines if l[4].strip()==mv),None)
                pre=any(l[4].strip().startswith(mv) or mv.startswith(l[4].strip()) for l in lines)
                gap=int(lines[0][0])-int(at[0]) if at and at[0] else 0
                kind='line 1' if at is lines[0] else ('line close' if gap<=8 else 'line worse') if at else 'part' if pre else 'own'
                if wait is None: wait=(int(lines[0][0])/100,kind)
            lines=[]
for (g,k),v in sorted(acc.items()): print(f'{g:12}{k:11} n {len(v):4}  chance after - before {100*S.mean(v):+.1f} (+-{200*S.stdev(v)/len(v)**.5 if len(v)>1 else 0:.1f})')
