import sys,os,json
sys.path.insert(0,os.environ.get("TREE","~/wt/mtg-balance"))
from src.ai.mtg import registry as R
from src.ai.mtg.port import PORT
from src.ai.mtg import combat as C, worth as W, port as P
from src.ai.core.uncollected import uncollected
o=uncollected(); o.__enter__()
ids=list(R._decks())
from src.decks.deck import DeckEntry
if os.environ.get("LISTS"):
    for who,new in json.load(open(os.environ["LISTS"])).items():
        dk=R._decks()[next(i for i in ids if who in i)]; have={e.card_name:e.quantity for e in dk.mainboard}; have.update(new)
        dk.mainboard[:]=[DeckEntry(card_name=n,quantity=q) for n,q in have.items() if q]
pick=lambda s: next(i for i in ids if s in i)
def upto(seed,a,b,turn,kind,ba="hard",bb="hard"):
    a,b=pick(a),pick(b); m=R.build_match(seed,a,b,R.BOTS[ba](seed,a),R.BOTS[bb](seed+7,b)); g=m.game
    if hasattr(g.state,"options"): g.state.options.auto_resolve_triggers=False
    PORT.start(g)
    while (d:=PORT.decision(g)) is not None:
        if g.state.turn_number>=turn and d.kind==kind: return g,m,d
        PORT.apply(g,m.bots[d.seat].decide(g,d,PORT))
