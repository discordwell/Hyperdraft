import json,sys; sys.path.insert(0,'.')
from src.wiki import minecraft as wiki
from src.cards.minecraft.world import DECKS, KEYWORDS, SPOKEN
w={"keywords":dict(KEYWORDS.values()),"spoken":{**SPOKEN,**{t:x for t,x,_ in wiki.WORDS}},"mined":wiki.mined(),"signs":wiki.signs(),"decks":{n:list(dict.fromkeys(c)) for n,c in DECKS.items()}}
open('frontend/src/table/games/minecraft/words.json','w').write(json.dumps(w,indent=1,ensure_ascii=False)+"\n"); print(w["mined"])
