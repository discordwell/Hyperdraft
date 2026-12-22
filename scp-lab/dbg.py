import qk
from qk import *
r=random.Random(5)
for i in range(300):
    g,h=SITES[i%4],CREWS[i//4%4]; s=C.deal((g.boss,list(g.cards)),(h.boss,list(h.cards)),i,FRONT)
    while s.over is None:
        m=Q.pick(s,r)
        try: s.do(m)
        except TypeError as e:
            import traceback; traceback.print_exc()
            c=s.cards[m[1]]; print(m,c.key,c.kind,c.on, m in s.moves()); raise SystemExit
print('ok')
