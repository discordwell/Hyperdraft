import sys, random; import arena as a
from src.ai.finance import mind as M, search as S
old=M.Mind._turn
def spy(self,f,clock):
    out=old(self,f,clock)
    if self.seat==0 and f.turn in (19,21): 
        print('T',f.turn,'cash',f.seats[0].cash,'hand',[c.name for _,c in f.seats[0].hand],'->',out)
        for l in self.ranked(f): print('   ',round(l.value,2),l.moves)
    return out
M.Mind._turn=spy
a.play(21,'The Deep End','Old Money','hard','hard')
