import sys; sys.path.insert(0,'~/wt/clankers')
from src.engine import clankers_core as C
for d,dk in C.decks().items():
    names=list(dict.fromkeys(dk.cards)); plain=[]; print('==',d,dk.core, len(dk.cards), 'cards', len(names),'kinds')
    for n in names:
        c=C.card(n); 
        t=c.text or ('drone' if c.drone else ''); p = not c.on and not c.acts and not c.needs and not c.text
        if p: plain.append(n)
        print(f"  {dk.cards.count(n)}x {n:24} {c.kind:8} {c.cost} {c.power}/{c.body} m{c.mounts}{' D' if c.drone else ''}{' PLAIN' if p else ''} | {c.text}")
    print('  plain', len(plain), 'of', len(names), plain)
