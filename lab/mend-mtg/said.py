"""said.py: the table's own steps for a few moves of point 3 and 4, as each side reads them"""
import sys; sys.path.insert(0,'~/wt/mtg')
from tests.table.mtg_table import table, do, Passer
def show(m,since): print([s.label for s in m.steps[since:]])
m=table({"board":["Mountain"]*3,"hand":["Nova Hellkite"]},{"board":["Llanowar Elves"]}); n=len(m.steps); do(m,"Cast Nova"); 
b=m.board(); print('stack',[(i['name'],b['cards'][i['card']].get('warped')) for i in b['stack'] if i.get('card') in b['cards']]); show(m,n)
seen=[(s.label,[c.get('warped') for i in s.board['stack'] for c in [s.board['cards'].get(i.get('card'))] if c]) for s in m.steps[n:] if s.board and s.board.get('stack')]; print('while it waits',seen)
m=table({"hand":["Steam Vents"]},{}); n=len(m.steps); do(m,"Play Steam"); do(m,"Steam Vents: Tapped"); show(m,n)
m=table({"board":["Swamp"]*3,"hand":["Bitter Triumph","Forest"]},{"board":["Llanowar Elves"]}); n=len(m.steps); do(m,"Cast Bitter"); print(m.board()['ask'] and [o['label'] for o in m.board()['ask']['options']]); do(m,"Bitter Triumph: pay 3"); show(m,n)
