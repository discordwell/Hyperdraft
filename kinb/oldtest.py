import sys,random; sys.path[:0]=['/tmp/kinb','~/wt/kin-balance']
from kinlab import _bot,C
import tests.table.test_kindling as T
O=_bot('/tmp/kinb/old.py')
for name in('REGULAR','HARD'):
    n=0
    for seed in range(5):
        st=T.scene("nightreader","carrion",hand=["holdfast","mending","harvest"],bench=["petal"],foe_bench=["munch"],lights=["leaf","sun","sun","sun"],foe_lights=["moon"]*4)
        st.sides[0].front.hurt, st.sides[1].front.hurt, st.sides[1].candles = 6, 9, 3
        b=O.Bot("p1",getattr(O,name),random.Random(seed)); t=st.turn
        while st.winner is None and st.turn==t: C.do(st,b.move(st))
        n+=st.winner==0
    print(name,'wins at once',n,'of 5')
