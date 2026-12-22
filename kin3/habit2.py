import sys; sys.path.insert(0,'/tmp/kin3'); from habit import *
def two(a):
    seed,candles,deals,old=a; st=at(candles); s=st.copy(); m_=OLD if old else B
    b=m_.Bot('p2',dataclasses.replace(m_.HARD,**deals),random.Random(seed)); line=[]
    while s.winner is None and C.to_move(s)[0]==1 and s.turn==st.turn:
        m=b.move(s); line.append(m); C.do(s,m)
    return s.winner==1, sum(c.kind=='kin' and i in('b4','b18') for i,c in s.sides[1].hand), len(s.sides[1].bench)
if __name__=='__main__':
    with Pool(3) as p:
        for candles in (3,4):
            for deals in ({},{'deals':1}):
                for old in (1,0):
                    r=p.map(two,[(s,candles,deals,old) for s in range(60)]); q=[x for x in r if not x[0]]
                    print('their candles',candles,'| one deal' if deals else '| in full','| old' if old else '| new','wins',len(r)-len(q),'| else: Rattle and Cackle both kept',sum(x[1]==2 for x in q),'one kept',sum(x[1]==1 for x in q),'of',len(q),flush=True)
