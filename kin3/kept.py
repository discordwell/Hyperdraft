"""kept.py GAMES.jsonl N   where a turn ends with small creatures still in the hand and room on the bench: what laying them first would have been worth (in 100ths of a match, by the bot's own judgement in many deals)"""
import sys,collections; a=sys.argv[1:]; sys.path.insert(0,'/tmp/kin3')
import lab; from lab import *
def look(r):
    out=[]; bot=B.Bot('p1',B.HARD,random.Random(1))
    for st,m in replay(r):
        if C.to_move(st)[1]!='main' or m.kind not in('attack','end'): continue
        me=st.active; s=st.sides[me]; kin=[id for id,c in s.hand if c.kind==C.KIN and not c.aim]; room=C.BENCH-len(s.bench)
        row=dict(turn=st.turn,bench=len(s.bench),kin=len(kin),hand=len(s.hand))
        if kin and room>0 and st.turn>1:
            seeds=[random.Random(7).getrandbits(32)+k for k in range(48)]
            f=lambda l:sum(bot._fares(st,me,l,x) for x in seeds)/len(seeds)
            now=f((m,)); row['now']=now; row['with']=max(f((*[C.Move('lay',i) for i in kin[:k]],m)) for k in range(1,min(room,len(kin))+1))
        after=st.copy(); C.do(after,m); row['won']=after.winner==me
        out.append(row)
    return out
if __name__=='__main__':
    rs=[json.loads(l) for l in open(a[0])][:int(a[1])]
    with Pool(PROCS) as p: rows=[x for y in p.imap_unordered(look,rs) for x in y if not x['won']]
    k=[x for x in rows if 'now' in x]; print('turns',len(rows),'that end with a creature in hand and room for it',len(k))
    for b in range(4):
        q=[x for x in k if x['bench']==b]
        if q: g=[x['with']-x['now'] for x in q]; print(' bench',b,':',len(q),'laying is worth %.3f on average; more than .03 in %d, more than .08 in %d, costs more than .03 in %d'%(sum(g)/len(g),sum(x>.03 for x in g),sum(x>.08 for x in g),sum(x<-.03 for x in g)))
