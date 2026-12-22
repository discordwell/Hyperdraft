"""Depths: how good is the line a way of looking leads to?  regret.py POSITIONS PROCS CONFIG...
CONFIG: roots=1,beam=10,ends=14,worlds=3,steps=12,ahead=3,ms=2200 (milliseconds of cpu for weighing; the search comes on top). The first is the yardstick.
Positions: a seat's choice in Hard v Hard, any time of its turn. The line each takes is weighed anew in CHECK fresh deals by AHEAD_CHECK turns, the same for every config."""
import sys,os,time,random,math; sys.path.insert(0,os.getcwd())
from multiprocessing import Pool
from src.engine import depths_core as C
from src.ai.depths import think as T, bot as B
from src.cards.depths.fleets import FLEETS
D=list(FLEETS); CHECK=int(os.environ.get('CHECK',160)); AC=int(os.environ.get('AHEAD_CHECK',3))
def cfg(t):
    kv=dict(roots=1,beam=10,ends=14,worlds=3,steps=12,ahead=3,ms=2200,cut=1,volley=0,rolls=0); kv.update({k:int(v) for k,v in (p.split('=') for p in t.split(',') if p)}); return kv
def gen(sea,me,c,rng):
    if sea.shot is not None: return [[m] for m in C.moves(sea)]
    th=T.Thinker(me,T.Effort(c['beam'],c['ends'],c['worlds'],c['steps'],volley=c['volley']),rng); no=lambda: False
    pool={}
    for r in range(c['roots']):
        root=th.world(sea)
        for v,line,after in sorted(th._beam(root,no),key=lambda e:-e[0])[:c['ends']]:
            if after.winner==me: return [line]
            pool.setdefault(tuple(line),v)
    for r in range(c['rolls']):
        root=th.world(sea) if r%4==0 else root; s=root.copy(); line=[]; first=rng.randint(1,5)
        while s.winner is None and len(line)<14:
            ms=[m for m in T.different(s,C.moves(s)) if m.kind!='end']
            m=rng.choice([m for m in ms if m.kind=='fire'] or ms) if ms and len(line)<first and rng.random()<.8 else T.quick_move(s)
            if m.kind=='end': break
            C.do(s,m); s=T.answered(s); line.append(m)
        if s.winner==me: return [line]
        pool.setdefault(tuple(line),0)
    if len(pool)<2: return [list(l)+[T.END] for l in pool]
    worlds=[th.world(sea) for _ in range(c['worlds'])]; judged=[]
    for line in pool: judged.append((sum(th._played_on(th._replayed(w,list(line))) for w in worlds)/len(worlds)-T.FUSS*len(line),line))
    judged.sort(key=lambda j:-j[0]); return [list(l)+[T.END] for _,l in judged[:c['ends']]]
def follow(world,me,line):
    s=world
    for m in line:
        if s.winner is not None: break
        if C.to_move(s)!=me: s=T.answered(s)
        if s.winner is not None or m not in C.moves(s): break
        C.do(s,m)
    return s
def cut(sea,me,line,rng):
    """up to the first thing it turns up, as a guest is given it"""
    w=sea.copy(); T.redeal(w,me,rng); out=[]
    for m in line:
        if m not in C.moves(w): break
        unknown={b.id for b in w.boats.values() if b.side!=me and not b.known}
        w.events=[]; C.do(w,m); out.append(m)
        if w.shot is not None and C.to_move(w)!=me: C.do(w,T.Move('let'))
        if w.winner is not None or any(e['kind']=='draw' and e['side']==me or e['kind'] in('found','mine') and e.get('target') in unknown for e in w.events): break
        w.events=None
    return out
def tried(sea,me,line,seed,ahead):
    w=sea.copy(); T.redeal(w,me,random.Random(seed)); t=w.turn+1+ahead; w=follow(w,me,line); return T.carry_on(w,me,t-w.turn)
def weigh(sea,me,lines,c,seed):
    alive=list(range(len(lines))); tot=[0.0]*len(lines); cnt=[0]*len(lines); rounds=max(1,(len(lines)-1).bit_length()); k=0
    t0=time.process_time(); n=0
    for r in range(rounds):
        end=t0+c['ms']/1000*(r+1)/rounds; m=0
        while m<4 or time.process_time()<end:
            for i in alive: tot[i]+=tried(sea,me,lines[i],seed+k,c['ahead']); cnt[i]+=1; n+=1
            k+=1; m+=1
        alive.sort(key=lambda i:-tot[i]/cnt[i])
        if r<rounds-1: alive=alive[:(len(alive)+1)//2]
    return lines[alive[0]],n
def one(job):
    seed,cfgs=job; a,b=D[seed%4],D[seed//4%4]; sea=C.new_sea((FLEETS[a],FLEETS[b]),seed); r=random.Random(seed)
    bots=[T.Thinker(j,B.LEVELS['hard'].effort._replace(tries=30),random.Random(seed*2+j)) for j in (0,1)]; me=seed//16%2; stop=r.randint(1,9); skip=r.randint(0,2); plan=[[],[]]
    while sea.winner is None:
        w=C.to_move(sea)
        if w==me and (sea.turn+1)//2>=stop and sea.shot is None and len(C.moves(sea))>3:
            if skip==0: break
            skip-=1
        if sea.shot is not None: plan[w]=[]; m=bots[w].answer(sea)
        else:
            if not plan[w] or plan[w][0] not in C.moves(sea): plan[w]=bots[w].turn(sea)
            m=plan[w].pop(0)
            if m.kind in B.LEARNS: plan[w]=[]
        C.do(sea,m)
    if sea.winner is not None: return None
    out=[]
    for c in cfgs:
        rng=random.Random(seed*31); t=time.process_time(); lines=gen(sea,me,c,rng)
        if c['cut']:
            seen=[]
            for l in lines:
                l=cut(sea,me,l,rng)
                if l and l not in seen: seen.append(l)
            lines=seen or lines
        ts=time.process_time()-t
        best,n=weigh(sea,me,lines,c,seed*1000) if len(lines)>1 else (lines[0],0); out.append((tuple(best),len(lines),ts,n))
    known={}
    for best,*_ in out:
        if best not in known: known[best]=sum(tried(sea,me,list(best),seed*1000+500000+k,AC) for k in range(CHECK))/CHECK
    return [(known[b],n,ts,k) for b,n,ts,k in out]
if __name__=='__main__':
    n,k=int(sys.argv[1]),int(sys.argv[2]); cfgs=[cfg(c) for c in sys.argv[3:]]; got=[]; t0=time.time()
    def say():
        print(len(got),'positions',round(time.time()-t0),'s')
        for i,c in enumerate(sys.argv[3:]):
            d=[100*(r[i][0]-r[0][0]) for r in got]; m=sum(d)/len(d); sd=(sum((x-m)**2 for x in d)/len(d))**.5
            print(f'{c:52} wins {100*sum(r[i][0] for r in got)/len(got):.1f}, better by {m:+.2f} (+-{2*sd/len(d)**.5:.2f}); {sum(r[i][1] for r in got)/len(got):.1f} lines, search {sum(r[i][2] for r in got)/len(got):.2f} s, {sum(r[i][3] for r in got)/len(got):.0f} tries; much better {sum(x>5 for x in d)}, worse {sum(x<-5 for x in d)}',flush=True)
    with Pool(k) as p:
        for r in p.imap_unordered(one,[(60000+s,cfgs) for s in range(n)]):
            if r:
                got.append(r)
                if len(got)%20==0: say()
    say()
