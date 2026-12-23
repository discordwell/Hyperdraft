import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
def show(m, since=0):
    for s in m.steps[since:]:
        b=s.board; print(s.n, s.by, s.kind, repr(s.label), '| turn', b['turn'], b['active'], b['step'], 'life', b['you']['life'], 'foe creatures', [b['cards'][i]['name'] for i in b['foe']['creatures']], 'stack', [i['name'] for i in b['stack']])
if __name__=='__main__':
    m=table({'board':['Island','Plains','Island'],'hand':["Aang's Iceberg","Negate"]},{'board':['Badgermole Cub','Llanowar Elves','Forest']},active='foe',bot=lambda:Passer(['Attack with']))
    print(labels(m)); n=0
    class A: pass
    do(m,"Cast Aang")
    print([a.label for a in m.legal()]); 
    do(m,"Choose their Badgermole"); show(m)
    print([a.label for a in m.legal()])
