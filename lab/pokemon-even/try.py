import sys; sys.path.insert(0,'$LEAD/reports/even')
import pokemon as G
from src.engine import pokemon_core as C; print(C.__file__)
for a,b,s,l in (('Charizard','Miraidon',5,'hard'),('Festival','Gardevoir',6,'hard'),('Festival','Gardevoir',5,'regular')):
    r=G.play(s,((a,G.DECKS[a]),(b,G.DECKS[b])),{},0,l); print({k:v for k,v in r.items() if k not in('seen','did')})
