import re,sys
from src.wiki import mtg
b=mtg.build()
for w in ("Flying","Reach","Deathtouch","First strike","Double strike","Trample","Menace","Lifelink","Haste","Ward","Warp","until end of turn","Planeswalker","Flash","Vigilance"):
    print(w,[ (c.key.name, c.face.cost if hasattr(c.face,'cost') else '', dict(c.face.stats) if c.face.stats else '') for c in b.cards if re.search(w,(c.rules_text or '')+' '+(getattr(c.face,'type_line','') or ''),re.I)][:7])
