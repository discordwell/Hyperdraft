import sys; sys.path.insert(0,'/tmp/kin3'); from habit import *
st=at(4); bot=B.Bot('p2',B.HARD,random.Random(5)); seeds=[random.Random(9).getrandbits(32)+k for k in range(150)]; n=0
for seed in range(60):
    s=st.copy(); b=B.Bot('p2',B.HARD,random.Random(seed)); line=[]; last=None
    while s.winner is None and C.to_move(s)[0]==1 and s.turn==st.turn:
        m=b.move(s); line.append(P.move_id(m)); 
        if m.kind in('attack','end'): last=(s.copy(),m)
        C.do(s,m)
    if last and sum(i in('b4','b18') for i,c in last[0].sides[1].hand)==2:
        q,m=last; f=lambda l:round(sum(bot._fares(q,1,l,x) for x in seeds)/len(seeds),3); L=lambda i:C.Move('lay',i)
        print(seed,line,'| bench',len(q.sides[1].bench),'| as played',f((m,)),'with one',f((L('b18'),m)),'both',f((L('b18'),L('b4'),m))); n+=1
        if n>7: break
