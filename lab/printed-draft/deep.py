import sys, os
sys.path.insert(0, os.getcwd())
from src.engine import draft_core as D
from tests.draft.scene import Scene
from src.ai.draft.words import Words
def look(s, t=""):
    g=s.g; a=g.ask; nm=lambda z: [g.obj[i].card.name for i in z]
    print(f"{t:<40}|", a and (a.seat, a.kind, a.window, a.prompt), g.step, g.life, "stack", [(i.card.name,i.label) for i in g.stack], "| mine", [(g.obj[i].card.name, *( (D.seen(g,i).p,D.seen(g,i).t) if D.is_creature(g.obj[i]) else ()), 'T' if g.obj[i].tapped else '') for i in g.bf if g.obj[i].ctl==0 and not g.obj[i].card.land], "theirs", [(g.obj[i].card.name, D.seen(g,i).p, D.seen(g,i).t) for i in g.bf if g.obj[i].ctl==1 and not g.obj[i].card.land], "hand", nm(g.hand[0]), "gr", nm(g.grave[0]), "/", nm(g.grave[1]), "ex", nm(g.exile))
def do(f):
    try: f()
    except Exception as e: print("EXC", f.__name__, type(e).__name__, str(e)[:300])
    return f
def turn_to(s, seat):
    g=s.g
    while not (g.active==seat and g.ask.seat==seat and g.ask.kind=="main"):
        a=g.ask; D.apply(g, ("attack",tuple(D.must_attack(g))) if a.kind=="attack" else ("block",()) if a.kind=="block" else D.PASS if a.kind in("main","respond") else ("pick", a.options[0]))
@do
def reflector():
    s=Scene(hand=["Reflector Mage"], theirs=["Elephant","Vorstclaw","Llanowar Elves"], their_lands=1).cast("Reflector Mage").pick("Llanowar Elves"); look(s,"Reflector bounced Elves")
    g=s.g
    for i in g.bf:
        if g.obj[i].card.name=="Island" and g.obj[i].ctl==1: g.obj[i].card=D.card_named("Forest")
    turn_to(s,1); print("   castable their turn:", [m for m in D.moves(g) if m[0]=="cast"]); turn_to(s,0); turn_to(s,1); print("   the turn after:", [m for m in D.moves(g) if m[0]=="cast"])
@do
def resto_stolen():
    s=Scene(hand=["Claim the Firstborn","Restoration Angel"], theirs=["Young Pyromancer"], colours="RW").cast("Claim the Firstborn","Young Pyromancer").cast("Restoration Angel").pick("Young Pyromancer")
    s.end(); look(s,"stolen, blinked by the Angel: stays mine")
@do
def bounce_stolen():
    s=Scene(hand=["Control Magic","Into the Roil"], theirs=["Vorstclaw"], colours="U").cast("Control Magic","Vorstclaw").cast("Into the Roil","Vorstclaw"); look(s,"stolen, bounced"); print("   their hand", [s.g.obj[i].card.name for i in s.g.hand[1]])
@do
def shinobi():
    s=Scene(mine=["Slither Blade"], hand=["Fallen Shinobi"], colours="UB"); g=s.g
    ids=g.lib[1][:2]; g.obj[ids[0]]=D.Obj(ids[0], D.card_named("Forest"),1,"lib"); g.obj[ids[1]]=D.Obj(ids[1], D.card_named("Gatekeeper of Malakir"),1,"lib")
    s.attack("Slither Blade"); s.ask; look(s,"shinobi: blocks"); s.use("Fallen Shinobi","Slither Blade"); s.ask; look(s, "after damage")
    print("   ", [Words(g,0).move(m) for m in D.moves(g)])
    m=next(m for m in D.moves(g) if m[0]=="land"); D.apply(g,m); look(s,"played their Forest")
    m=next(m for m in D.moves(g) if m[0]=="cast" and m[5]); D.apply(g,m); s.ask; look(s,"their Gatekeeper kicked")
@do
def undying():
    s=Scene(mine=["Strangleroot Geist","Good-Fortune Unicorn","Goblin Bombardment"], colours="RG").use("Goblin Bombardment","them").pick("Strangleroot Geist"); look(s,"Geist back with Unicorn (4/3)")
    s.use("Goblin Bombardment","them").pick("Strangleroot Geist"); look(s,"and again: stays dead")
@do
def skeleton():
    s=Scene(mine=["Reassembling Skeleton","Goblin Bombardment"], colours="BR"); 
    for _ in range(2): s.use("Goblin Bombardment","them"); s.use("Reassembling Skeleton")
    look(s,"Skeleton given up twice")
@do
def flashback():
    s=Scene(hand=["Faithless Looting","Mogg Fanatic","Travel Preparations"], colours="RG", mine=["Soul Warden"]).cast("Faithless Looting"); s.pick("Mogg Fanatic").pick("Travel Preparations") if s.ask.kind=="choice" else None; look(s,"Looting"); s.cast("Faithless Looting", how="flashback"); look(s,"Looting flashed back"); 
@do
def scavenge():
    s=Scene(grave=["Deadbridge Goliath"], mine=["Conclave Mentor"], colours="G").use("Deadbridge Goliath","Conclave Mentor"); look(s,"scavenge on Mentor 2/2 +6 (5+1)")
@do
def copter():
    s=Scene(mine=["Smuggler's Copter","Faerie Seer"], hand=["Man-o'-War"], colours="U"); s.use("Smuggler's Copter"); look(s,"crewed"); s.attack("Smuggler's Copter"); s.ask; look(s,"attacks")
    s.pick(True); s.ask; look(s,"looting"); s.pick(s.g.obj[s.ask.options[0]].card.name); s.ask; look(s,"after"); s.end(); look(s,"their turn: no creature any more")
@do
def dragon():
    s=Scene(mine=["Phantasmal Dragon","Bonesplitter"]).use("Bonesplitter","Phantasmal Dragon"); look(s,"equipping Phantasmal Dragon")
@do
def cloak():
    s=Scene(hand=["Armadillo Cloak"], theirs=["Vorstclaw"], colours="GW").cast("Armadillo Cloak","Vorstclaw"); turn_to(s,1); D.apply(s.g,D.PASS); D.apply(s.g,("attack",(s.id("Vorstclaw"),))); 
    while s.g.ask.kind!="main": D.apply(s.g, ("block",()) if s.g.ask.kind=="block" else D.PASS)
    look(s,"their Cloaked creature hits: I gain")
@do
def biomancer():
    s=Scene(mine=["Master Biomancer"], hand=["Hangarback Walker","Raise the Alarm"], colours="WUG").cast("Hangarback Walker",x=1); look(s,"Hangarback X=1 with Biomancer (3 counters)"); s.cast("Raise the Alarm"); look(s,"tokens 3/3")
@do
def clamp():
    s=Scene(mine=["Skullclamp","Soul Warden"]).use("Skullclamp","Soul Warden"); look(s,"Skullclamp on a 1/1")
@do
def seer():
    s=Scene(hand=["Eyes in the Skies","Mist-Syndicate Naga"], mine=["Mist-Syndicate Naga"], colours="WU").attack("Mist-Syndicate Naga"); s.ask; look(s,"Naga copied"); s.cast("Eyes in the Skies"); s.pick("Mist-Syndicate Naga"); look(s,"populated")
@do
def warden():
    s=Scene(hand=["Zealous Conscripts"], theirs=["Mogg Fanatic","Soul Warden"], colours="R").cast("Zealous Conscripts").pick("Mogg Fanatic").use("Mogg Fanatic","Soul Warden"); look(s,"Conscripts, Fanatic given up")
@do
def soul():
    s=Scene(mine=["Soulherder","Cloudblazer"]); s.end(); look(s,"Soulherder: end"); 
@do
def ops():
    s=Scene(mine=["Ophiomancer","Carrion Feeder"], colours="B"); turn_to(s,1); look(s,"Ophiomancer their upkeep")
@do
def treasure():
    s=Scene(mine=["Treasure","Mayhem Devil"], hand=["Lightning Bolt"], colours="B", theirs=["Vorstclaw"]).cast("Lightning Bolt","them"); look(s,"Bolt with Treasure: Devil"); s.pick("them"); look(s)
