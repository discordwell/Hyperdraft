import sys, os
exec(open(os.path.expanduser("~/lab/printed-draft/deep.py")).read().split("@do\ndef reflector")[0])
def their(s, name, at=None, colour="Island", how=None, mode=None):
    g=s.g
    while g.ask.seat!=1: D.apply(g, D.PASS)
    m=[m for m in D.moves(g) if m[0] in("cast","act") and g.obj[m[1]].card.name==name and (at is None or any(r==at or r in g.obj and g.obj[r].card.name==at for r in m[3])) and (mode is None or m[6]==mode)]
    assert m, (name, "not offered", [(x[0], x[1] in g.obj and g.obj[x[1]].card.name) for x in D.moves(g) if len(x)>1], g.ask.window)
    D.apply(g,m[0]); return s
def lands(s, name, seat=1):
    for i in s.g.bf:
        if s.g.obj[i].card.land and s.g.obj[i].ctl==seat: s.g.obj[i].card=D.card_named(name)
    return s
def settle(s):
    g=s.g
    while g.stack and g.ask.kind=="respond": D.apply(g,D.PASS)
@do
def control_roiled():
    s=Scene(hand=["Control Magic"], theirs=["Vorstclaw"], their_hand=["Into the Roil"], their_lands=2, colours="U").cast("Control Magic","Vorstclaw"); g=s.g
    s.g.wary=3; D.apply(g,D.PASS) if g.ask.kind=="main" else None
    look(s,"stolen"); their(s,"Into the Roil","Control Magic"); settle(s); look(s,"Control Magic bounced: Vorstclaw home")
@do
def sower_blink():
    s=Scene(hand=["Sower of Temptation","Ephemerate"], theirs=["Vorstclaw","Elephant"], colours="WU", lands=8).cast("Sower of Temptation").pick("Vorstclaw"); look(s,"Sower steals Vorstclaw"); s.cast("Ephemerate","Sower of Temptation"); look(s,"blinked: asks"); s.pick("Elephant"); look(s,"now Elephant, Vorstclaw home")
@do
def priest_answered():
    s=Scene(hand=["Banisher Priest"], theirs=["Vorstclaw","Elephant"], their_hand=["Lightning Bolt"], their_lands=1, colours="W"); lands(s,"Mountain"); s.cast("Banisher Priest").pick("Vorstclaw"); their(s,"Lightning Bolt","Banisher Priest"); settle(s); look(s,"Priest dies with trigger waiting: Vorstclaw stays")
@do
def journey_answered():
    s=Scene(hand=["Journey to Nowhere"], theirs=["Vorstclaw","Thrashing Brontodon"], their_lands=1, colours="W"); s.cast("Journey to Nowhere").pick("Vorstclaw"); their(s,"Thrashing Brontodon","Journey to Nowhere"); settle(s); look(s,"Journey destroyed in reply: Vorstclaw gone for good (old wording)")
@do
def hanger():
    s=Scene(mine=["Hangarback Walker+2","Goblin Bombardment"], colours="R").use("Goblin Bombardment","them").pick("Hangarback Walker"); look(s,"two Thopters")
@do
def scales():
    s=Scene(mine=["Hardened Scales"], hand=["Hangarback Walker","Triskelion","Rishkar, Peema Renegade"], colours="G", lands=12).cast("Hangarback Walker",x=1).cast("Triskelion"); look(s,"Scales: Walker 2, Trisk 4+1=5/5?")
@do
def guide():
    s=Scene(mine=["Llanowar Elves","Goblin Bombardment"], hand=["Elephant Guide"], colours="G").cast("Elephant Guide","Llanowar Elves"); look(s,"Guide 4/4"); s.use("Goblin Bombardment","them").pick("Llanowar Elves"); look(s,"Elephant")
@do
def rancor_foe():
    s=Scene(hand=["Rancor","Lightning Bolt"], theirs=["Llanowar Elves"], colours="GR").cast("Rancor","Llanowar Elves").cast("Lightning Bolt","Llanowar Elves"); look(s,"Rancor back to my hand")
@do
def rancor_fizzle():
    s=Scene(hand=["Rancor"], mine=["Llanowar Elves"], their_hand=["Lightning Bolt"], their_lands=1, colours="GR"); lands(s,"Mountain"); s.cast("Rancor","Llanowar Elves"); their(s,"Lightning Bolt","Llanowar Elves"); settle(s); look(s,"Rancor's target gone: Rancor in the graveyard (never was on the table)")
@do
def warboss():
    s=Scene(mine=["Legion Warboss","Attended Knight"], colours="R"); s.pass_() if False else None; D.apply(s.g,D.PASS); look(s,"Warboss: Goblin made"); print("   must", [s.g.obj[i].card.name for i in D.must_attack(s.g)])
@do
def okiba():
    s=Scene(hand=["Village Rites"], mine=["Midnight Reaper","Blood Artist"], theirs=["Elephant"], colours="B").cast("Village Rites").pick("Blood Artist"); look(s,"Rites on Artist: Reaper draws+1 dmg, Artist own trigger"); 
@do
def reaper_token():
    s=Scene(mine=["Midnight Reaper","Soldier","Goblin Bombardment"], colours="B").use("Goblin Bombardment","them").pick("Soldier"); look(s,"token dies: Reaper silent")
@do
def slitter():
    s=Scene(mine=["Tetsuko Umezawa, Fugitive","Elephant","Wall of Omens"], colours="U"); print("   unblockable:", [(s.g.obj[i].card.name, sorted(D.seen(s.g,i).kw)) for i in s.g.bf if not s.g.obj[i].card.land])
@do
def tragic():
    s=Scene(hand=["Tragic Slip"], mine=["Mogg Fanatic"], theirs=["Vorstclaw","Soul Warden"], colours="BR").use("Mogg Fanatic","Soul Warden").cast("Tragic Slip","Vorstclaw"); look(s,"morbid -13/-13")
@do
def push():
    s=Scene(hand=["Fatal Push"], mine=["Clue"], theirs=["Vorstclaw","Elephant","Steel Leaf Champion","Blade Splicer","Restoration Angel"], colours="B"); print("   push:", [s.g.obj[m[3][0]].card.name for m in D.moves(s.g) if m[0]=="cast"]); s.use("Clue"); print("   push revolt:", [s.g.obj[m[3][0]].card.name for m in D.moves(s.g) if m[0]=="cast" and s.g.obj[m[1]].card.name=="Fatal Push"])
@do
def grave_order():
    s=Scene(hand=["Victimize"], mine=["Soul Warden"], grave=["Grave Titan","Mulldrifter"], colours="B").cast("Victimize"); look(s,"victimize"); s.pick("Soul Warden") if s.ask.kind=="choice" else None; look(s,"two back tapped")
@do
def reanimate():
    s=Scene(hand=["Reanimate"], their_grave=["Phantasmal Dragon","Grave Titan"], colours="B").cast("Reanimate","Grave Titan"); look(s,"Reanimate Titan -6 life")
@do
def contempt():
    s=Scene(hand=["Vraska's Contempt"], theirs=["Kokusho, the Evening Star"], colours="B").cast("Vraska's Contempt","Kokusho, the Evening Star"); look(s,"exiled, +2 life, no dies")
@do
def selfless():
    s=Scene(mine=["Selfless Spirit","Elephant"], hand=["Fumigate"], colours="W").use("Selfless Spirit").cast("Fumigate"); look(s,"Fumigate with indestructible: Elephant lives, gain 0")
@do
def carrion():
    s=Scene(mine=["Kokusho, the Evening Star","Falkenrath Aristocrat","Soul Warden"], colours="B").use("Falkenrath Aristocrat").pick("Soul Warden"); look(s,"Aristocrat ate a Human: counter"); s.use("Falkenrath Aristocrat").pick("Kokusho, the Evening Star"); look(s,"ate Kokusho: drain 5, no counter")
@do
def monster():
    s=Scene(mine=["Nessian Asp"], colours="G", lands=14).use("Nessian Asp"); look(s,"8/9"); print("   again offered:", any(m[0]=="act" for m in D.moves(s.g)))
@do
def raid_x():
    s=Scene(hand=["Banefire"], theirs=["Vorstclaw"], colours="R", lands=7); xs=sorted({m[4] for m in D.moves(s.g) if m[0]=="cast"}); print("   Banefire X:", xs); s.cast("Banefire","them",x=5); look(s,"5 dmg")
