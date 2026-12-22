"""What the counting scripts share. TREE: the worktree whose bot plays."""
import sys, os, time, json, io, contextlib, gc, random
sys.path[:0]=[os.environ.get("TREE","~/wt/mtg")]
with contextlib.redirect_stdout(io.StringIO()):
    from src.ai.mtg import registry as R, bot as BB, worth as W, combat as C, port as P
    from src.ai.mtg.port import PORT
    from src.ai.core.seeds import bot_rng
    from src.ai.core.fork import fork, fork_for_seat, Mold
    from src.ai.core.port import Action, Decision
    from src.ai.core.uncollected import uncollected
    from src.table.ids import Counter, counted
    from src.table.patience import Patience
from src.engine.types import CardType, ZoneType
from src.engine.queries import get_power, get_toughness, has_ability, is_creature
from src.engine.turn import Phase, Step
ids=list(R._decks()); pairs=[(a,b) for a in ids for b in ids]; random.Random(5).shuffle(pairs)
def mb(): return int(open('/proc/self/statm').read().split()[1])*4//1024
class Watched:
    """A match whose ids are counted, so that its log makes it again anywhere."""
    def __init__(s,seed,a,b):
        s.ids=Counter()
        with counted(s.ids): s.g=R.deal(seed,a,b); PORT.start(s.g)
        s.seats=list(s.g.state.players); s.log=[]
    def apply(s,aid):
        with counted(s.ids): r=PORT.apply(s.g,Action(aid,"","x"))
        if r.ok: s.log.append(aid)
        return r
MAKE=BB
if os.environ.get("OLD"):       # the bot as it was (old/mtg_old), on this tree's rules
    import src.ai; src.ai.__path__.append('~/lab/sure-mtg/old')
    from src.ai.mtg_old import bot as MAKE
def bot(seat,tier,seed,clocked=True):
    b=MAKE.Bot(seat,tier,bot_rng(seed))
    if clocked: b.patience=Patience(tier); b.clock=b.patience
    return b
def ask(b,g,d):
    with counted(Counter(1<<24)), uncollected(): return b.decide(g,d,PORT)
def again(m,upto):
    """The match of a record as it stood before its move number ``upto``."""
    w=Watched(m["seed"],m["a"],m["b"])
    for aid in m["log"][:upto]:
        r=w.apply(aid)
        if not r.ok: raise RuntimeError(f"{aid}: {r.reason}")
    return w
def names(g,oid):
    o=g.state.objects.get(oid); return o.name if o else ("P1" if oid==list(g.state.players)[0] else "P2")
def told(g,seat):
    """The position in a few lines, from ``seat``."""
    st=g.state; out=[]
    for pid in st.players:
        row=[]
        for o in map(st.objects.get,st.zones["battlefield"].objects):
            if o.controller!=pid: continue
            t=o.name+("(T)" if o.state.tapped else "")
            if is_creature(o,st):
                kw=[k for k in C.KEYWORDS if has_ability(o,k,st)]; t+=f" {get_power(o,st)}/{get_toughness(o,st)}{'*' if o.state.summoning_sickness else ''} {' '.join(kw)}".rstrip()
            row.append(t)
        hand=[st.objects[i].name for i in st.zones["hand_"+pid].objects]
        out.append(f"{'ME ' if pid==seat else 'FOE'} life {st.players[pid].life} hand {hand if pid==seat else len(hand)} | "+", ".join(sorted(row)))
    return f"turn {st.turn_number} {g.turn_manager.phase.name}\n"+"\n".join(out)
