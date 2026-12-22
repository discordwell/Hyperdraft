"""A real match of the table from turn 1: stacked libraries, both sides play a land a turn. The person's moves by label."""
import sys, os
TREE=os.environ.get("TREE","~/wt/printed-mtg-2"); sys.path[:0]=[TREE]
from src.ai.mtg import port as P
from src.ai.mtg.hand import sit
from src.cards import ALL_CARDS as CARDS
from src.engine.game import Game
from src.engine.types import ZoneType, CardType
from src.table.game import Dealt, Setup
from src.table.games.mtg import MagicTable
from src.table.match import Match

def is_land(n): return CardType.LAND in CARDS[n].characteristics.types

class Foe:
    """Plays a land each turn, does what `wants` names (label starts) when it can, else as little as it may."""
    def __init__(s, wants=(), attack=False): s.wants=list(wants); s.attack=attack
    def decide(s, game, d, port):
        from src.table.games.mtg import MagicTable
        acts=[a for a in port.legal(game,d) if not a.disabled_reason]
        for w in list(s.wants):
            hit=next((a for a in acts if a.label.startswith(w)),None)
            if hit: s.wants.remove(w); return hit
        if d.kind=="main":
            hit=next((a for a in acts if a.kind=="land"),None)
            if hit: return hit
        if d.kind=="attack" and s.attack: return max(acts,key=lambda a:len(a.attackers))
        for idle in ("keep","pass","attack:","block:"):
            hit=next((a for a in acts if a.id==idle),None)
            if hit: return hit
        return acts[0]

class Real:
    def __init__(s, mine, theirs=(), wants=(), first=0, attack=False, fill="Plains", ffill="Swamp", quiet=False, rounds=None, deal_life=None, seed=1):
        lab=s
        class T(MagicTable):
            def deal(self, setup):
                g=Game(mode="mtg"); seats=[g.add_player(n).id for n in ("You","Foe")]
                g.state.rng_seed=seed
                for pid,cards,f in ((seats[0],mine,fill),(seats[1],theirs,ffill)):
                    for n in ([f]*(60-len(cards))+list(cards)[::-1]):
                        g.add_card_to_library(pid, CARDS[n])
                order=seats if first==0 else seats[::-1]
                P.PORT.start(g)
                if first: # who begins: set by turn manager
                    pass
                sit(g, seats[0])
                return Dealt(g, tuple(seats), {seats[1]: s.foe})
        s.foe=Foe(wants,attack); s.quiet=quiet
        s.m=Match("lab",Setup("mtg",("",""),0,"hard",1,guest=None),T()); s.n=0
        s.g()
        s.seen_steps=0
    def g(s):
        while s.m.foe_step(): pass
    @property
    def game(s): return s.m.now.game
    @property
    def st(s): return s.game.state
    def moves(s, noise=False):
        return [a for a in s.m.legal() if noise or a.kind not in ("stop","hold")]
    def labels(s):
        import re
        out={}
        for a in s.moves():
            if a.kind=="mana": continue
            l=re.sub(r" \(\d+ of \d+\)| #\d+","",a.label)+("" if not a.disabled_reason else f"  [NO: {a.disabled_reason}]")
            out[l]=out.get(l,0)+1
        return [l if n==1 else f"{l}  x{n}" for l,n in out.items()]
    def steps(s):
        new=s.m.steps[s.seen_steps:]; s.seen_steps=len(s.m.steps)
        for x in new:
            if not s.quiet and x.kind not in("deal",) and x.label: print(f"    . {x.by}: {x.label}")
    def do(s, start, look=False, pre=False):
        ms=[a for a in s.m.legal() if not a.disabled_reason]
        import re; N=lambda l:re.sub(r' \(\d+ of \d+\)| #\d+','',l)
        mv=next((a for a in ms if a.label==start),None) or next((a for a in ms if a.label.startswith(start)),None) or next((a for a in ms if N(a.label).startswith(start)),None)
        if mv is None:
            print(f"!! no move {start!r} in {s.labels()}"); return False
        if pre:
            pv=s.m.preview(mv.id); print("   PREVIEW", brief(pv.get("board",pv)) if isinstance(pv,dict) else pv)
            print("   keys", [k for k in pv if k!='board'], {k:v for k,v in pv.items() if k not in('board','moves')})
        if not s.quiet: print(f"> {mv.label}")
        r=s.m.act(mv.id)
        if r is not None: print("!! refused:", r); return False
        s.g(); s.steps()
        if look: s.show()
        return True
    def show(s, moves=True):
        print(brief(s.m.board()))
        if moves: print("   MOVES:", *s.labels(), sep="\n      ")
    def to(s, turn, drop=True):
        """Play the first land offered each turn and end the turn, until it is my main phase of my n-th turn."""
        q=s.quiet; s.quiet=True
        for _ in range(400):
            b=s.m.board(); a=b.get("ask")
            if s.m.ended: print("ENDED"); break
            if a is None: break
            if a["kind"]=="mulligan": s.do("Keep"); continue
            mine=s.st.active_player==s.m.now.mover and a["kind"]=="main" and b["step"]=="main1"
            if mine:
                s.n=(s.st.turn_number+1)//2 if s.st.active_player==list(s.st.players)[0] else 0
                ls=[x for x in s.moves() if x.kind=="land"]
                if ls and (s.n<turn or drop): s.do(ls[0].label); continue
                if s.n>=turn: break
                s.do("End turn"); continue
            if a["kind"]=="main": s.do("End turn"); continue
            ms=[x for x in s.moves() if not x.disabled_reason and x.kind!="mana"]
            pick=next((x for x in ms if x.kind=="pass" or x.id in("go:block","go:attack")),None) or ms[0]
            s.do(pick.label)
        s.quiet=q; s.steps() if not q else None
        s.seen_steps=len(s.m.steps)
        return s

def cardline(c,i):
    t=c["name"]
    if "power" in c: t+=f" {c['power']}/{c['toughness']}"
    if c.get("damage"): t+=f" dmg{c['damage']}"
    if c.get("tapped"): t+=" (T)"
    if c.get("sick"): t+=" sick"
    for k in ("counters","keywords","ward","level","loyalty","warped","on"):
        if c.get(k): t+=f" {k}={c[k]}"
    if c.get("token"): t+=" tok"
    return t
def squash(xs):
    from collections import Counter
    return ', '.join(x if n==1 else f'{n}x {x}' for x,n in Counter(xs).items())
def brief(b):
    if not isinstance(b,dict) or "you" not in b: return str(b)[:600]
    c=b["cards"]; out=[f"   == turn {b['turn']} {b['active']} {b['step']}"]
    L=lambda ids:squash([cardline(c[i],i) if i in c else str(i) for i in ids]) if isinstance(ids,list) else str(ids)
    for w in ("you","foe"):
        s=b[w]
        out.append(f"   {w}: life {s['life']} hand({s['hand_size']}) [{L(s['hand'])}] lib {s['library']} speed {s.get('speed')} pool {s.get('pool')} mana {s.get('mana')}")
        out.append(f"      creatures: {L(s['creatures'])} | others: {L(s['others'])} | lands: {L(s['lands'])}")
        if s["graveyard"] or s["exile"]: out.append(f"      grave: {L(s['graveyard'])} | exile: {L(s['exile'])}")
    if b["stack"]: out.append("   stack: "+ "; ".join(f"{i['name']}<{i['kind']} by {i['by']}> targets={i['targets']} text={i['text']!r}" for i in b["stack"] ))
    k=b.get("combat")
    if k: out.append(f"   combat: {k['stage']} result={k['result'] and {**k['result'],'dies':[c[i]['name'] if i in c else i for i in k['result']['dies']]}} lanes={[(c[l['attacker']]['name'],[c[x]['name'] for x in l['blockers']],'dies' if l['dies'] else '',l['through']) for l in k['lanes']]}")
    a=b.get("ask")
    if a: out.append(f"   ask: {a['kind']} {a['prompt']!r} least {a['least']} most {a['most']} options={[o['label'] for o in a['options']]} picked={len(a['picked'])}")
    return "\n".join(out)

class Laid(Real):
    """The same tools on a position laid by hand (tests/table/mtg_table.py)."""
    def __init__(s, you, foe, wants=(), attack=False, quiet=False, **how):
        from tests.table.mtg_table import lay
        lab=s; s.foe=Foe(wants,attack); s.quiet=quiet
        class T(MagicTable):
            def deal(self, setup):
                g,me,other=lay(you,foe,**how); sit(g,me); return Dealt(g,(me,other),{other:lab.foe})
        s.m=Match("lab",Setup("mtg",("",""),0,"hard",1,guest=None),T()); s.n=0; s.seen_steps=0; s.g(); s.seen_steps=len(s.m.steps)

def skip(r, turn=None):
    """Pass, block nothing, take the first of a choice, until it is my main phase (a new turn)."""
    t0=r.m.board()["turn"]
    for _ in range(80):
        b=r.m.board(); a=b["ask"]
        if a is None or r.m.ended: return
        if a["kind"]=="main" and b["active"]=="you":
            if turn is None or b["turn"]>t0: return
            r.do("End turn"); continue
        ls=[l for l in r.labels() if "[NO" not in l]
        r.do(next((l for l in ls if l.startswith(("Go on","No blocks","Let","No attack"))),None) or ls[0].split("  x")[0])
Real.skip=skip
