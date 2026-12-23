import sys; sys.path.insert(0,'.'); sys.path.insert(0,'~/lab/mend2-mtg')
from tests.table.mtg_table import *
from ice import show
def ends(m): return [(a.label,a.kind,a.placement,len(a.targets)) for a in m.legal() if a.kind in('choose','done','mark')]
m=table({'board':['Island'],'hand':['Meticulous Archive','Negate'],'library':['Hallowed Fountain','Island','Island']},{}); do(m,'Play Meticulous'); print(m.board()['ask']['prompt'],ends(m))
n=len(m.steps); do(m,'Keep Hallowed'); show(m,n-2); m.undo(); n=len(m.steps); do(m,'Put Hallowed'); show(m,n)
m=table({'board':['Island']*4+["Aang's Iceberg"],'library':['Hallowed Fountain','Negate','Island']},{}); do(m,"Aang's Iceberg: W"); print(m.board()['ask']['prompt'],ends(m)); do(m,'Choose Negate'); print(ends(m)); do(m,'Do not'); n=len(m.steps); do(m,'Keep both'); show(m,n)
m=table({'board':['Island','Plains','Island'],'hand':["Aang's Iceberg"]},{'board':['Llanowar Elves']}); do(m,"Cast Aang"); print(ends(m)); n=len(m.steps); do(m,'Exile nothing'); show(m,n)
m=table({'board':['Swamp']*2,'hand':["Deep-Cavern Bat"]},{'hand':['Shock']}); do(m,"Cast Deep"); print(ends(m))
m=table({'board':['Mountain']*3,'hand':["Tersa Lightshatter",'Shock','Shock']},{}); do(m,"Cast Tersa"); print(ends(m))
m=table({'board':['Forest']*6,'hand':["Nature's Rhythm"],'library':['Llanowar Elves','Forest']},{}); do(m,"Cast Nature's Rhythm with X = 3"); print(ends(m))
m=table({'board':['Swamp']*3,'hand':["Undercity Sewers"]},{'board':['Island'],'hand':['Thundering Falls']}); do(m,"Play Undercity"); do(m,'Put Mountain'); do(m,'End turn'); show(m,1)
m=table({'board':['Swamp']*3},{'board':['Island'],'hand':['Thundering Falls']},bot=lambda:Passer(['Play Thundering','Keep','Put'])); do(m,'End turn'); show(m,1)
