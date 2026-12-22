import json,sys
sys.path.insert(0,'.')
from src.cards.pokemon.printed.cards import CARDS
for c in sorted(CARDS.values(), key=lambda c:(c.kind,c.name)):
    if c.kind=='pokemon':
        print(f"{c.name} [{c.type} {c.hp} s{c.stage} rt{c.retreat} pz{c.prizes} wk{c.weak} {','.join(sorted(c.tags))}]", '|', c.ability and c.ability.name, '|', '; '.join(f"{a.name} {a.cost} {a.damage}{a.sign}" for a in c.attacks))
