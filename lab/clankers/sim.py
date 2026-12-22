"""python sim.py N [level] [decks]   round robin with the bot on both seats: matrix, lengths, what happened."""
import lite,sys,random,time,collections,os,multiprocessing as mp,math
from src.engine import clankers_core as C
from src.ai.clankers import bot as B
def game(seed,a,b,la,lb,wa=None,wb=None,watch=None):
    s=C.new_game(seed,a,b); s.log=None; M=collections.Counter(); P=[collections.Counter(),collections.Counter()]
    bots=[B.Bot('p1',la,random.Random(seed*7+1),wa or B.Weights()),B.Bot('p2',lb,random.Random(seed*7+2),wb or B.Weights())]
    n=0; lead=0; spent=0
    while True:
        who=C.to_move(s)
        if who is None or n>2500: break
        i,k=who; t0=time.perf_counter(); m=bots[i].move(s); M['ms']+=1000*(time.perf_counter()-t0); n+=1
        if m[0]=='end' or k=='main' and m[0]=='fight' and not s.fought: pass
        if watch: watch(s,m)
        if m[0] in('build','weld','run','set up'): P[i][s.names[m[1]].name]+=1
        if m[0]=='yard': M['yard']+=1; P[i]['yard:'+next(p.card.name for p in s.yard if p.id==m[1])]+=1
        if m[0]=='fight':
            for x in s.sent:
                r=C.find(s,x)[1]; M['att']+=1; M['attp']+=bool(r.parts); M['att2']+=len(r.parts)>1; P[i]['~att']+=1; P[i]['~attp']+=bool(r.parts); P[i]['~partsatt']+=len(r.parts)
        if m[0]=='block': M['blk']+=1
        if m[0]=='end': M['unspent']+=s.seats[i].compute; M['turns']+=1; M['floor']+=len(s.seats[i].floor); M['tall']+=max((len(r.parts) for r in s.seats[i].floor),default=0); M['yardsize']+=len(s.yard)
        before=len(s.yard); C.do(s,m)
        if m[0] in('fight','hold','run','act'): M['toyard']+=max(0,len(s.yard)-before)
        if m[0]=='end' and s.turn==7: 
            lead=B.worth(s,0,B.Weights())
    return s.winner,s.turn,M,P,lead,s.cause
def job(a): return game(*a)
def table(jobs,procs):
    if procs<=1: yield from map(job,jobs)
    else:
        with mp.Pool(procs) as pool: yield from pool.imap(job,jobs,chunksize=2)
for kv in filter(None,os.environ.get('SET','').split(',')):
    k,v=kv.split('='); setattr(C,k,int(v))
if os.environ.get('FAST'): C.compute_on=lambda t:min(10,2+t)
if __name__=='__main__':
    N=int(sys.argv[1]); lv=getattr(B,(sys.argv[2] if len(sys.argv)>2 else 'QUICK').upper()); procs=int(os.environ.get('P','1'))
    D=sys.argv[3].split(',') if len(sys.argv)>3 else list(C.decks()); off=int(os.environ.get('SEED','0'))
    jobs=[(off+1000*k+97*i+13*j,a,b,lv,lv) for k in range(N) for i,a in enumerate(D) for j,b in enumerate(D)]
    W=collections.defaultdict(list); T=[]; M=collections.Counter(); played=collections.defaultdict(collections.Counter); wonp=collections.defaultdict(collections.Counter); first=0; L=[0,0]; cause=collections.Counter(); t0=time.time(); nd=collections.Counter()
    for jb,(w,t,m,P,lead,cz) in zip(jobs,table(jobs,procs)):
        a,b=jb[1],jb[2]; W[a,b].append(.5 if w is None else float(w==0)); T.append(t); M+=m; first+=w==0; cause[cz if cz=='overtime' else 'robots']+=1
        if w is not None: L[1]+=1; L[0]+=(lead>0)==(w==0)
        for i,d in ((0,a),(1,b)): 
            played[d]+=P[i]; nd[d]+=1
            for c in P[i]: wonp[d][c]+=1; wonp[d]['W:'+c]+= w==i
    G=len(jobs); T.sort()
    print(f'{G} games {time.time()-t0:.0f}s, {M["ms"]/G/1000:.1f}s each | half-turns med {T[G//2]} p10 {T[G//10]} p90 {T[9*G//10]} | first {first/G:.2f} | leader at 7 wins {L[0]/max(1,L[1]):.2f} | {dict(cause)}')
    print('per game:',{k:round(M[k]/G,1) for k in('att','blk','toyard','yard')},'attackers with a part',round(M['attp']/max(1,M['att']),2),'two',round(M['att2']/max(1,M['att']),2),'floor',round(M['floor']/M['turns'],1),'tallest',round(M['tall']/M['turns'],1),'unspent',round(M['unspent']/M['turns'],1),'yard size',round(M['yardsize']/M['turns'],1))
    print('deck     '+' '.join(f'{b[:7]:>8}' for b in D)+'   share (both seats)')
    for a in D:
        sh={b:(sum(W[a,b])+sum(1-x for x in W[b,a]))/(len(W[a,b])+len(W[b,a])) for b in D}
        o=[v for b,v in sh.items() if b!=a]; print(f'{a:8} '+' '.join(f'{sh[b]:8.2f}' if b!=a else '       -' for b in D)+f'   {sum(o)/max(1,len(o)):.2f}')
    print('attackers with a part, parts each:',{d:(round(played[d]['~attp']/max(1,played[d]['~att']),2),round(played[d]['~partsatt']/max(1,played[d]['~att']),2)) for d in D})
    if os.environ.get('CARDS'):
        for d in D:
            dk=C.decks()[d]; cnt=collections.Counter(dk.cards); print('==',d)
            rows=[(played[d][c]/nd[d]/cnt[c],c) for c in cnt]
            print('  '+', '.join(f'{c} x{cnt[c]} {r:.2f}/{(wonp[d]["W:"+c]/max(1,wonp[d][c])):.2f}' for r,c in sorted(rows,reverse=True)))
            print('  yard:',', '.join(f'{c[5:]} {n/nd[d]:.2f}' for c,n in played[d].most_common() if c.startswith('yard:'))[:400])
