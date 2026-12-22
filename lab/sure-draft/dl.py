"""What the draft's counting scripts share. TREE: the worktree whose bot plays; OLD=1: the bot as it was (old/draft_old) on this tree's rules."""
import sys, os, time, json, random, heapq, gc, glob
from itertools import count, product
TREE=os.environ.get("TREE","~/wt/mtg"); sys.path[:0]=[TREE]
import src.ai
src.ai.__path__.append('~/lab/sure-draft/old')
from src.ai.draft import registry as R, bot as B, combat as C, player as P
from src.ai.draft.port import PORT, SEATS, new_game
from src.ai.core.seeds import bot_rng
from src.engine import draft_core as D
from src.table.patience import Patience
if os.environ.get("OLD"):
    from src.ai.draft_old import player as MAKE
else: MAKE=P
pairs=R.pairings(); random.Random(5).shuffle(pairs)
PASS=D.PASS
def seatbot(make,s,level,seed):
    p=make.Player(s,level,bot_rng(seed)); p.clock=p.patience=Patience(level); return p
def deal(seed,a,b): g=D.new_game((R.deck_list(a),R.deck_list(b)),seed); return g
def again(m,upto):
    g=deal(m["seed"],m["a"],m["b"])
    for mv in m["log"][:upto]: D.apply(g,tup(mv))
    return g
def tup(x): return tuple(tup(y) for y in x) if isinstance(x,(list,tuple)) else x
BLANK=D.Card("A blank",types=frozenset({"Sorcery"}),cost=D.Cost((),99),mv=99)
def blanked(g,seat):
    """What `seat` sees: the other hand and every library card it does not know are blanks."""
    h=D.clone(g); h.log=None; h.witness=None; h.quiet=None; known=g.known[seat]
    for pile in (h.hand[1-seat],h.lib[0],h.lib[1]):
        for i in pile:
            if i not in known: h.obj[i]=D.Obj(i,BLANK,h.obj[i].owner,h.obj[i].zone,h.obj[i].stamp)
    return h
def after(g,move):
    h=D.clone(g)
    try: D.apply(h,move)
    except ValueError: return None
    return h
class Judge:
    """Whether `me` can win this turn whatever the other side does with what lies on the table."""
    def __init__(s,me,most=4000): s.me,s.most,s.n=me,most,0; s.dry=False
    def child(s,g,mv): s.n+=1; return after(g,mv)
    def key(s,g): return (B.signature(g),tuple(g.att),tuple(sorted((a,tuple(b)) for a,b in g.blk.items())),g.passed,len(g.stack),g.ask.window if g.ask else "",g.ask.seat if g.ask else -1,tuple(g.lands))
    def fight(s,g,memo):
        """AND/OR from combat on (or from any question): True when it wins."""
        if g is None: return False
        if g.over is not None: return g.over==s.me
        if g.turn!=s.turn: return False
        k=s.key(g)
        if k in memo: return memo[k]
        if s.n>s.most: s.dry=True; return False
        memo[k]=False; a=g.ask
        if a.seat!=s.me:
            mv=s.blocks(g) if a.kind=="block" else [PASS]+D.priority_moves(g,a.seat) if a.kind in ("respond","main") else [("pick",o) for o in a.options]
            r=all(s.fight(s.child(g,m),memo) for m in mv)
        else:
            if a.kind=="attack": mv=[("attack",tuple(D.can_attack(g,s.me)))]
            elif a.kind=="main":
                if g.step=="main1": mv=[PASS]
                else: mv=[m for m in B.sensible(g,s.me,D.priority_moves(g,s.me)) if m[0]!="mana"]+[]
            elif a.kind=="respond": mv=[PASS]+B.sensible(g,s.me,D.priority_moves(g,s.me))
            else: mv=[("pick",o) for o in a.options[:12]]
            r=any(s.fight(s.child(g,m),memo) for m in mv)
        memo[k]=r; return r
    def blocks(s,g):
        first=("block",C.most_stopped(C.units(g,g.att),C.ready_blockers(g,1-s.me)))
        out=[first] if D.check_blocks(g,first[1]) is None else []
        return out+[m for m in D.blocks(g)[:400] if m not in out]
    def missing(s,g):
        """Life left after everybody attacks into the blocks that stop most (nobody else answers)."""
        me,foe=s.me,1-s.me
        if g.step!="main1": return g.life[foe]
        att=C.units(g,D.can_attack(g,me)); att=[u for u in att if u.p>0]
        if not att: return g.life[foe]
        able=C.ready_blockers(g,foe); laid=C.most_stopped(att,able); by={u.id:u for u in able}; on={}
        for b,a in laid: on.setdefault(a,[]).append(by[b])
        return g.life[foe]-sum(C.fight(a,tuple(on.get(a.id,())))[0] for a in att)
    def win(s,g):
        """(the line of main phase moves before the attack) or None."""
        s.turn=g.turn; seen=set(); q=[(0,0,g,[])]; o=count(1); memo={}
        while q:
            _,_,h,line=heapq.heappop(q)
            a=h.ask
            if h.over is not None: 
                if h.over==s.me: return line
                continue
            if h.turn!=s.turn or a is None: continue
            if s.n>s.most: s.dry=True; return None
            if a.seat!=s.me:
                c=s.child(h,PASS if a.kind in ("main","respond") else ("pick",a.options[0]))   # the other side's answers off the table: seen to by hand
                if c is not None: heapq.heappush(q,(s.missing(c)-1000,next(o),c,line+[("they",)]))
                continue
            if a.kind=="main":
                k=s.key(h)
                if k in seen: continue
                seen.add(k)
                if s.missing(h)<=s.slack(h) and s.fight(h,memo): return line
                mv=B.sensible(h,s.me,D.priority_moves(h,s.me))
            elif a.kind=="respond": mv=[PASS]+B.sensible(h,s.me,D.priority_moves(h,s.me))
            else: mv=[("pick",x) for x in a.options[:14]]
            for m in mv:
                c=s.child(h,m)
                if c is None: continue
                if c.over is not None:
                    if c.over==s.me: return line+[m]
                    continue
                w=c.ask is not None and c.ask.kind!="main"
                heapq.heappush(q,(s.missing(c)+.3*len(line)-(1000 if w else 0),next(o),c,line+[m]))
        return None
    def slack(s,h):
        """How much a trick could still bring in the fight: nothing with no trick in hand."""
        t=[m for w in ("attack","blocks","stack") for m in D.priority_moves(h,s.me,w)]
        return 12 if t else 0
def dead(end,seat,most=3000):
    """At the start of the other side's turn (their main phase): whether what lies there kills `seat` whatever it does with what it has."""
    if end.over is not None: return end.over!=seat
    h=blanked(end,seat); j=Judge(1-seat,most); r=j.win(h); return True if r is not None else None if j.dry else False
def told(g,seat):
    def row(s):
        vw=D.view(g); out=[]
        for i in g.bf:
            o=g.obj[i]
            if o.ctl==s: v=vw.get(i); out.append(o.card.name+("(T)" if o.tapped else "")+(f" {v.p}/{v.t-o.dmg}"+("*" if D.sick(g,o) else "")+("".join(" "+w for w in v.kw)) if v else ""))
        lands={}
        for x in out[:]:
            if any(x.startswith(n) for n in ("Plains","Island","Swamp","Mountain","Forest")): lands[x]=lands.get(x,0)+1; out.remove(x)
        return ", ".join(sorted(out)+[f"{n} {x}" for x,n in lands.items()])
    f=1-seat
    return f"turn {g.turn} {g.step} active {g.active}\nME  life {g.life[seat]} hand {[g.obj[i].card.name for i in g.hand[seat]]} grave {[g.obj[i].card.name for i in g.grave[seat]]}\n    {row(seat)}\nFOE life {g.life[f]} hand {len(g.hand[f])}\n    {row(f)}"
def say(g,m): return " ".join(g.obj[x].card.name if isinstance(x,str) and x in g.obj else str(x) for x in ([m[0]]+[y for z in m[1:] for y in (z if isinstance(z,tuple) else (z,))]) if x not in ((),None,0,False))
