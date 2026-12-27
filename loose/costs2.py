import re,sys
sys.path.insert(0,'.')
from src.cards.mtg import CARDS
from tests.table.mtg_table import table,labels
k=0
for n,c in CARDS.items():
    for m in re.finditer(r"((?:\{\w(?:/\w)?\})+)[^:\n\"(]*:", c.text or ""):
        print(n,'|',m[0]); k+=1
print(k)
