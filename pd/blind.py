import sys, os, random
sys.path.insert(0, sys.argv[1]); os.chdir(sys.argv[1])
from src.engine import draft_core as D
from tests.draft.scene import Scene
from src.ai.draft.player import Player
def play(s, seat, theirs=lambda g,a: ("block",()) if a.kind=="block" else D.PASS if a.kind in("respond","main") else ("attack",()) if a.kind=="attack" else ("pick",a.options[0]), n=30):
    g=s.g; P=Player(seat,"hard",random.Random(3)); out=[]; t=g.turn
    for _ in range(n):
        a=g.ask
        if a is None or g.turn!=t: break
        m=P.move(g) if a.seat==seat else theirs(g,a)
        if a.seat==seat: out.append((a.kind,a.window, [g.obj[x].card.name if isinstance(x,str) and x in g.obj else [g.obj[y].card.name for y in x if isinstance(y,str) and y in g.obj] if isinstance(x,tuple) else x for x in m]))
        D.apply(g,m)
    return out, g.life
print("rampager", play(Scene(mine=["Elephant"], hand=["Ghor-Clan Rampager"], colours="RG", lands=2, their_life=7),0))
print("rampager vs blocker", play(Scene(mine=["Elephant"], hand=["Ghor-Clan Rampager"], theirs=["Centaur"] if False else ["Vampire Nighthawk"], colours="RG", lands=2, their_life=20),0, theirs=lambda g,a: ("block",tuple(D.block_pairs(g)[:1])) if a.kind=="block" else D.PASS))
print("charm ds", play(Scene(mine=["Vorstclaw"], hand=["Boros Charm"], colours="RW", lands=2, their_life=20),0))
print("charm ds lethal", play(Scene(mine=["Vorstclaw"], hand=["Boros Charm"], colours="RW", lands=2, their_life=14),0))
print("tbr", play(Scene(mine=["Vorstclaw"], hand=["Temur Battle Rage"], colours="RW", lands=2, their_life=20),0))
print("sphere", play(Scene(mine=["Myr Battlesphere","Myr","Myr","Myr","Myr"], colours="RW", lands=2, theirs=["Vorstclaw","Vampire Nighthawk"], their_life=20),0))
# they Doom Blade my Vorstclaw / Fumigate
for spell in ("Mortify","Fumigate"):
    for held in ("Boros Charm","Valorous Stance"):
        s=Scene(mine=["Vorstclaw","Hero of Bladehold"], hand=[held], their_hand=[spell], their_lands=6, colours="RW", lands=2); g=s.g
        for i in g.bf:
            o=g.obj[i]
            if o.ctl==1 and o.card.land: o.card=D.card_named("Plains" if int(i[1:])%2 else "Swamp")
        while g.active==0 or g.ask.seat!=1 or g.ask.kind!="main": D.apply(g, ("attack",()) if g.ask.kind=="attack" else D.PASS)
        m=[m for m in D.moves(g) if m[0]=="cast" and (not m[3] or g.obj[m[3][0]].card.name=="Hero of Bladehold")]
        if not m: print(spell,"not castable", [g.obj[i].card.name for i in g.bf if g.obj[i].ctl==1]); continue
        D.apply(g,m[0]); print(spell, held, play(s,0,n=1))
print("sphere open", play(Scene(mine=["Myr Battlesphere","Myr","Myr","Myr","Myr"], colours="RW", lands=2, their_life=20),0))
print("sphere open2", play(Scene(mine=["Myr Battlesphere","Myr","Myr","Myr","Myr","Alloy Myr","Elephant"], theirs=["Typhoid Rats"], colours="RW", lands=2, their_life=20),0))
