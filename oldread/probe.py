import sys; sys.path.insert(0,'.')
from tests.table.mtg_table import lay
from src.wiki import mtg as wiki
from src.engine import Event, EventType, ZoneType
D=sorted({n for d in wiki._lists().values() for n in d})
def seen(**e):
    g,you,foe=lay({"board":["Llanowar Elves",*["Forest"]*10],"hand":["Negate"],**e},{"board":["Llanowar Elves"]})
    p=g.state.players
    out=[]
    mine=[o for i in g.state.zones["battlefield"].objects if (o:=g.state.objects[i]).controller==you]
    def n(): return p[you].life,p[foe].life,len(g.state.zones[f"hand_{you}"].objects),len(g.state.zones["battlefield"].objects),len(g.state.pending_triggers) if hasattr(g.state,'pending_triggers') else None, g.state.pending_choice is not None
    a=n(); g.emit(Event(type=EventType.LIFE_CHANGE,payload={'player':you,'amount':3})); b=n(); out.append(('life',b))
    g.emit(Event(type=EventType.DAMAGE,source=mine[0].id,payload={'target':foe,'amount':1,'source':mine[0].id})); out.append(('dmg',n()))
    g.emit(Event(type=EventType.DRAW,payload={'player':you,'amount':1})); out.append(('draw',n()))
    g.emit(Event(type=EventType.TAP,payload={'object_id':mine[1].id})); out.append(('tap',n()))
    g.emit(Event(type=EventType.OBJECT_DESTROYED,payload={'object_id':mine[0].id})); out.append(('die',n()))
    return out
print(seen()); 
print(seen(library=D)); print(seen(graveyard=D)); print(seen(hand=["Negate",*D]))
