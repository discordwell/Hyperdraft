import sys,re; sys.path.insert(0,'.')
from src.cards.kindling import BOOK, words
from src.engine.hearthstone_core import CARDS
from src.table.games.kindling import printed
n=lambda t,p: len(re.findall(rf"\b(?:{p})\b", t, re.I))
def crooked(said, across):
    return bool(n(across,"enem(?:y|ies)") or n(across, "they|them|their") < n(said,"you|your") or n(across,"you|your") < n(said,"enem(?:y|ies)"))
for d in CARDS.values():
    if crooked(d.text, d.across or d.text): print("NF", d.key, "|", d.text, "|", d.across)
for c in BOOK.cards.values():
    p,q=printed(c), printed(c, False)
    for a,b in ((p["text"], q.get("across", q["text"])),)+(((p["haunt"]["text"],q["haunt"]["text"]),) if "haunt" in p else ()):
        if crooked(a,b): print("K", c.id,"|",a,"|",b)
