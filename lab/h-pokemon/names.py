import sys, re
sys.path.insert(0, "~/wt/h-pokemon")
from src.cards.pokemon.printed.cards import CARDS
from src.wiki.pokemon import GLOSSARY
terms = [g[0] if isinstance(g, tuple) else g.term for g in GLOSSARY]
for c in CARDS.values():
    for n in ([c.ability.name] if c.ability else []) + [a.name for a in c.attacks]:
        if ":" in n or any(re.search(rf"\b{re.escape(t)}\b", n, re.I) for t in terms):
            print(c.name, "|", n)
    if c.attacks and any(not a.cost for a in c.attacks): print("free", c.name)
print(terms)
