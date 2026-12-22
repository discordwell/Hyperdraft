import sys; sys.path.insert(0,'.')
from tests.table.test_mtg_rules import *
for seed in range(1,9):
    m=Match("r",Setup("mtg", ("golgari_midrange_netdeck", "simic_ouroboroid_netdeck"), 0, "regular", seed), MagicTable()); foe_moves(m)
    b=m.board(); print(seed,b['turn'],b['active'],b['ask'] and b['ask']['kind'],[ (s.by,s.kind,s.label) for s in m.steps][:4]); do(m,'Keep'); b=m.board(); print('   ',b['turn'],b['active'],b['step'],b['you']['library'],[ (s.by,s.kind,s.label) for s in m.steps][:6])
m=table({"board": ["Mountain"] * 4 + ["Steam Vents"], "hand": ["Sunspine Lynx"], "life": 1}, {"life": 1, "board": ["Steam Vents"]}); do(m,'Cast Sunspine'); print(m.ended)
m=table({"board": [("Formidable Speaker", {}), ("Forest", {"tapped": True}), "Forest"]}, {"board": ["Mountain"]*2, "hand": ["Shock","Shock"]}, active="foe", bot=lambda: Passer(["Cast Shock on"]))
print(m.board()['stack'],labels(m)); 
do(m, next(l for l in labels(m) if "Speaker" in l and "Untap" in l or "Formidable" in l)); print([(s.by,s.kind,s.label) for s in m.steps]); print(names(m,'you','graveyard'),[c for c in m.board()['cards'].values() if c['name']=='Forest'])
m=table({"board": [CUB, (ELVES, {"sick": True})]}, {"board": [ELVES]}); do(m,f"Attack them with {CUB}"); print(m.board()['cards'].values()); do(m,'Declare the attack'); print([(s.by,s.kind,s.label) for s in m.steps],m.board()['step'],m.board()['active'],labels(m))
