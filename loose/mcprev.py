import re, random
from src.table.match import Match
from src.table.game import Setup
m = Match("0"*16, Setup("minecraft", ("raider","miner"), 0, "regular", 5))
r=random.Random(1); n=0
for i in range(400):
    if m.bot_to_move: m.foe_step(); continue
    ms=[x for x in m.legal() if not x.disabled_reason]
    if not ms: break
    for x in ms:
        if re.search(r'their health \d+', x.label):
            p=m.preview(x.id); n+=1; print(x.id, x.label, p['ok'], p.get('sure'), p['board']['foe']['health'], m.board()['foe']['health'], p['board'].keys()-m.board().keys()); 
    if n>6: break
    m.act(r.choice(ms).id)
