import sys, os
exec(open(os.path.expanduser("~/lab/printed-draft/deep4.py")).read().split("@do\ndef control_roiled")[0])
@do
def track_beast():
    s=Scene(hand=["Beast Within"], mine=["Tireless Tracker"], theirs=["Vorstclaw"], colours="G").cast("Beast Within","Vorstclaw"); look(s,"Beast Within: Beast 3/3 for them")
@do
def infantry():
    s=Scene(mine=["Kiln Fiend","Sprite Dragon","Thermo-Alchemist","Guttersnipe","Young Pyromancer","Electrostatic Infantry","Monastery Swiftspear","Balmor, Battlemage Captain"], hand=["Lightning Bolt"], colours="RU").cast("Lightning Bolt","them"); look(s,"one Bolt: 3+2, Fiend 5/3+1, ...")
@do
def flash_blink_attacker():
    s=Scene(mine=["Elephant","Mulldrifter"], hand=["Restoration Angel"], theirs=["Vorstclaw"], colours="WU").attack("Mulldrifter"); s.cast("Restoration Angel").pick("Mulldrifter"); look(s,"attacker blinked: out of combat, drew 2"); finish(s.g); look(s,"no damage")
@do
def equip_moves():
    s=Scene(mine=["Loxodon Warhammer","Elephant","Soul Warden"], colours="W").use("Loxodon Warhammer","Elephant").use("Loxodon Warhammer","Soul Warden"); look(s,"Warhammer moved")
@do
def stolen_equip():
    s=Scene(hand=["Zealous Conscripts"], theirs=["Loxodon Warhammer","Elephant"], mine=["Soul Warden"], colours="R").cast("Zealous Conscripts").pick("Loxodon Warhammer"); look(s,"Warhammer stolen"); print("   equip offered:", any(m[0]=="act" for m in D.moves(s.g))); s.use("Loxodon Warhammer","Soul Warden"); look(s,"on mine"); s.end(); look(s,"their turn: Warhammer theirs, still attached to mine")
@do
def copter_steal():
    s=Scene(mine=["Smuggler's Copter","Elephant"], theirs=["Vorstclaw"], hand=["Swords to Plowshares"], colours="W"); print("   Swords at Copter uncrewed:", [s.g.obj[m[3][0]].card.name for m in D.moves(s.g) if m[0]=="cast"]); s.use("Smuggler's Copter"); print("   crewed:", [s.g.obj[m[3][0]].card.name for m in D.moves(s.g) if m[0]=="cast"])
@do
def undying_token():
    s=Scene(hand=["Reanimate"], their_grave=["Strangleroot Geist"], mine=["Goblin Bombardment"], colours="B").cast("Reanimate","Strangleroot Geist").use("Goblin Bombardment","them"); look(s,"their Geist reanimated, given up: back under OWNER")
@do
def persist_control():
    s=Scene(hand=["Claim the Firstborn"], theirs=["Penumbra Spider"], mine=["Goblin Bombardment"], colours="R"); print("   spider mv4 not offered:", [s.g.obj[m[3][0]].card.name for m in D.moves(s.g) if m[0]=="cast"])
@do
def claim_token():
    s=Scene(hand=["Claim the Firstborn"], theirs=["Hangarback Walker+3","Beast"], mine=["Goblin Bombardment"], colours="R"); print("   ", [s.g.obj[m[3][0]].card.name for m in D.moves(s.g) if m[0]=="cast"]); s.cast("Claim the Firstborn","Hangarback Walker").use("Goblin Bombardment","them"); look(s,"their Walker given up by me: Thopters mine")
@do
def triskelion_mana():
    s=Scene(mine=["Rishkar, Peema Renegade","Steel Leaf Champion+1"], hand=["Banefire"], colours="RG", lands=1); print("   Banefire X:", sorted({m[4] for m in D.moves(s.g) if m[0]=="cast"}), "(1 land + Champion's mana)")
@do
def end_twice():
    s=Scene(hand=["Raise the Alarm","Restoration Angel"], mine=["Mulldrifter"], colours="WU"); turn_to(s,1); D.apply(s.g,D.PASS); g=s.g
    if g.ask.kind=="attack": D.apply(g,("attack",()))
    look(s,"their end step"); s.cast("Raise the Alarm") if g.ask.seat==0 else None; look(s,"and again")
