from src.cards.pokemon.printed.cards import CARDS
from src.cards.pokemon.printed.decks import DECKS
served={n for d in DECKS.values() for n in d}
for c in CARDS.values():
    if c.name in served:
        for a in c.attacks: print(f"{c.name} | {a.name} | {a.cost} | dmg={a.damage}{a.sign} amount={bool(a.amount)} most={bool(a.most)} | {a.text}")
print()
for c in CARDS.values():
    if c.name in served and c.ability: print(f"{c.name} | {c.ability.name} once={c.ability.once} | {c.ability.text}")
print()
for c in CARDS.values():
    if c.name in served and c.kind=='tool': print(c.name,'|',c.text)
