import sys; sys.path.insert(0,'.')
from tests.clankers.test_hard import *
from src.ai.clankers import bot as B
ob=Bot._best
def nm(s,m):
    w=m.split(); 
    return ' '.join([w[0]]+[ (s.names[x].name if x in s.names else x) for x in w[1:]])
def best(self,s,found):
    r=ob(self,s,found)
    if s.active==0 and self.me==0 and self.level is HARD:
        print('--- looked',round(self._now()-self._from,2),len(found))
        for n,m in found[:6]: print('   ',round(n,1),[nm(s,x) for x in m])
        print('  chose',[nm(s,x) for x in r], next((round(n,1) for n,m in found if m==r),None))
    return r
od=Bot._out_of_danger
def oo(self,s,f,b):
    r=od(self,s,f,b)
    if s.active==0 and self.me==0 and self.level is HARD:
        print("  best",len(b),"safe",len(r),"late",self._late(), [any(x is y for y in b) for x in r])
        for x in r: print("     ",[nm(s,y) for y in x.moves])
    return r
Bot._out_of_danger=oo
Bot._best=best
s,did=turn(ethos_at_a_wall(),HARD,int(sys.argv[2]),float(sys.argv[1])); print(did)
