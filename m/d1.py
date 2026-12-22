import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import *
from tests.table.test_mtg import _all_block
match = table({"board": ["Sentinel of the Nameless City"]}, {"board": ["Badgermole Cub", "Llanowar Elves", "Formidable Speaker"]})
match.bots[match.board()["foe"]["id"]].decide = _all_block(match)
do(match, "Attack them with Sentinel"); do(match, "Declare the attack")
b=match.board(); print({c['name']:(c.get('power'),c.get('toughness')) for c in b['cards'].values()})
for m in match.legal():
    if m.kind=='first':
        p=match.preview(m.id); t=p['board']; nm=lambda i:t['cards'].get(i,{}).get('name',i)
        print(m.label, p.get('sure'), t['ask'], t['combat'] and [nm(i) for i in t['combat']['result']['dies']] if t['combat'] and t['combat']['result'] else None, [nm(i) for i in t['foe']['graveyard']], t['active'], t['step'], t['turn'])
