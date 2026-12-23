import sys, re, importlib.util
sp=importlib.util.spec_from_file_location('sides','~/wt/mend2-finance/src/table/sides.py'); sides=importlib.util.module_from_spec(sp); sp.loader.exec_module(sides)
sys.path.insert(0,'~/wt/mend2-depths')
from src.cards.depths.fleets import CARDS, KEYWORDS
for c in CARDS.values():
    a=sides.across(c.text)
    if a or 'enem' in c.text.lower(): print(f'{c.name}: {c.text}\n      > {a}')
for n,t in KEYWORDS.values():
    a=sides.across(t)
    if a or 'enem' in t.lower(): print(f'KEY {n}: {t}\n      > {a}')
