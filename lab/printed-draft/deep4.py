import sys, os
exec(open(os.path.expanduser("~/lab/printed-draft/deep3.py")).read().split("@do\ndef control_roiled")[0])
def finish(g):
    for _ in range(40):
        a=g.ask
        if a.kind=="main": return
        D.apply(g, D.PASS if a.kind=="respond" else ("block",()) if a.kind=="block" else ("pick",a.options[0]))
@do
def control_roiled():
    s=Scene(hand=["Control Magic"], theirs=["Vorstclaw"], their_hand=["Into the Roil"], their_lands=2, colours="U").cast("Control Magic","Vorstclaw"); settle(s)
    turn_to(s,1); look(s, "stolen"); their(s,"Into the Roil","Control Magic"); settle(s); look(s,"Control Magic bounced: Vorstclaw home")
@do
def hanger():
    s=Scene(mine=["Hangarback Walker+2","Goblin Bombardment"], colours="R").use("Goblin Bombardment","them"); look(s,"two Thopters")
@do
def guide():
    s=Scene(mine=["Llanowar Elves","Goblin Bombardment"], hand=["Elephant Guide"], colours="G").cast("Elephant Guide","Llanowar Elves").use("Goblin Bombardment","them"); look(s,"Elephant")
@do
def victim():
    s=Scene(hand=["Victimize"], mine=["Soul Warden"], grave=["Grave Titan","Mulldrifter"], colours="B").cast("Victimize","Grave Titan","Mulldrifter"); look(s,"two back tapped")
@do
def victim_none():
    s=Scene(hand=["Victimize"], mine=[], grave=["Grave Titan","Mulldrifter"], colours="B").cast("Victimize","Grave Titan","Mulldrifter"); look(s,"nothing to sacrifice: nothing returns")
@do
def spectral_forest():
    s=Scene(hand=["Beast Within"], mine=["Tireless Tracker"], colours="G"); s.cast("Beast Within", s.id("Forest")); look(s,"Beast Within on own land")
@do
def pattern():
    s=Scene(mine=["Lotleth Troll+1"], hand=["Soul Warden"], theirs=["Vorstclaw"], colours="BG"); s.use("Lotleth Troll") if False else None
    print([ (m[0], s.g.obj[m[1]].card.acts[m[2]].label) for m in D.moves(s.g) if m[0]=="act"])
@do
def infantry():
    s=Scene(mine=["Kiln Fiend","Sprite Dragon","Thermo-Alchemist","Guttersnipe","Young Pyromancer","Electrostatic Infantry","Monastery Swiftspear","Balmor, Battlemage Captain"], hand=["Faithless Looting"], colours="RU").cast("Faithless Looting"); s.pick(s.g.obj[s.ask.options[0]].card.name).pick(s.g.obj[s.ask.options[0]].card.name); look(s,"one sorcery"); s.cast("Faithless Looting", how="flashback"); s.pick(s.g.obj[s.ask.options[0]].card.name).pick(s.g.obj[s.ask.options[0]].card.name); look(s,"flashback too")
@do
def sower_steal_token():
    s=Scene(hand=["Claim the Firstborn","Fling"], theirs=["Imperious Perfect"], colours="R").cast("Claim the Firstborn","Imperious Perfect").cast("Fling","them"); look(s,"Claim+Fling")
@do
def gray():
    s=Scene(hand=["Gray Merchant of Asphodel"], mine=["Changeling Outcast","Gatekeeper of Malakir"], colours="B").cast("Gray Merchant of Asphodel"); look(s,"devotion B + BB + BB(MB:1?)")
@do
def drake():
    s=Scene(hand=["Crackling Drake"], grave=["Fling","Unearth"], mine=[], colours="UR").cast("Crackling Drake"); look(s,"Drake 2/4")
@do
def cage():
    s=Scene(mine=["Kessig Cagebreakers"], grave=["Fling","Soul Warden","Elephant"], colours="G").attack("Kessig Cagebreakers"); look(s,"two wolves tapped attacking")
@do
def shinobi_ninja_token():
    s=Scene(mine=["Slither Blade"], hand=["Mist-Syndicate Naga"], colours="U").attack("Slither Blade"); s.use("Mist-Syndicate Naga","Slither Blade"); g=s.g
    finish(g)
    look(s,"Naga hit: copy")
@do
def infiltrator():
    s=Scene(mine=["Slither Blade"], hand=["Ingenious Infiltrator"], colours="UB").attack("Slither Blade"); s.use("Ingenious Infiltrator","Slither Blade"); g=s.g
    finish(g)
    look(s,"Infiltrator: a Ninja hit: draw")
@do
def furmaster():
    s=Scene(mine=["Slither Blade","Changeling Outcast"], hand=["Silver-Fur Master","Ninja of the Deep Hours"], colours="UB"); s.cast("Silver-Fur Master"); look(s,"Outcast is a Ninja 2/2"); s.attack("Slither Blade"); print([ (m[0], s.g.obj[m[1]].card.name) for m in D.moves(s.g) if m[0]=="act"], "free mana", sum(not s.g.obj[i].tapped for i in s.g.bf if s.g.obj[i].card.land))
