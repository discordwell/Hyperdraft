import sys; sys.path[:0]=['tests/table','.']
from tests.table.pokemon_position import *
m=seated(position(["Dusknoir","Raikou",("Iron Hands ex","")],["Charizard ex","Pidgey"]))
print([(a.id,a.label) for a in m.legal()])
a=next(a for a in m.legal() if a.kind=="ability"); m.act(a.id)
print(m.legal()); 
while not any(a.kind=="promote" for a in m.legal()): m.act(m.legal()[0].id); print(m.legal())
