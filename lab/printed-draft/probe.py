import sys, os
sys.path.insert(0, os.getcwd())
from src.engine import draft_core as D
from tests.draft.scene import Scene
def show(t, *a): print(f"{t:<62}", *a)
def tryit(name):
    def deco(f):
        try: f()
        except Exception as e: show(name, "EXC", type(e).__name__, str(e)[:200])
    return deco
@tryit("hero")
def _():
    s = Scene(mine=["Hero of Bladehold"]).attack("Hero of Bladehold"); show("Hero of Bladehold attacks alone: their life (13 by a player)", s.life[1])
@tryit("brago aura")
def _():
    s = Scene(mine=["Brago, King Eternal"], hand=["Control Magic", "Claustrophobia"], theirs=["Vorstclaw", "Grave Titan"], colours="U")
    s.cast("Control Magic", "Vorstclaw").cast("Claustrophobia", "Grave Titan").attack("Brago, King Eternal")
    print(s.ask.prompt, [s.g.obj[o].card.name if o else o for o in s.ask.options])
    s.pick("Control Magic", None)
    show("Brago blinks Control Magic: attached to / Vorstclaw ctl", s.obj("Control Magic").att, s.obj("Vorstclaw").ctl, s.ask.prompt, s.ask.kind)
@tryit("brago dragon")
def _():
    s = Scene(mine=["Brago, King Eternal", "Phantasmal Dragon"]).attack("Brago, King Eternal").pick("Phantasmal Dragon")
    show("Brago targets Phantasmal Dragon (sacrificed by a player)", s.zone("Phantasmal Dragon"))
@tryit("flicker aura")
def _():
    s = Scene(hand=["Flickerwisp"], theirs=["Vorstclaw", "Soul Warden"], mine=["Soul Warden"], their_hand=["Rancor"])
    r = s.id("Rancor"); g = s.g
    D.enter(g, r, 1, att=s.id("Vorstclaw")); g.hand[1].clear()
    s.cast("Flickerwisp").pick("Rancor"); s.end()
    show("Flickerwisp and Rancor: where, attached", s.zone("Rancor"), s.obj("Rancor").att)
@tryit("prince takes back")
def _():
    s = Scene(hand=["Charming Prince"], mine=["Soul Warden", "Vorstclaw"], theirs=["Sower of Temptation"])
    D.take_control(s.g, s.id("Vorstclaw"), 1, s.id("Sower of Temptation"))
    s.cast("Charming Prince"); show("Charming Prince may aim at my creature they took", s.id("Vorstclaw") in s.ask.options)
@tryit("jarad outcast")
def _():
    s = Scene(grave=["Jarad, Golgari Lich Lord"], mine=["Changeling Outcast"], colours="G")
    show("Jarad comes back for a Changeling as Swamp (never)", any(m[0]=="act" and m[1]==s.id("Jarad, Golgari Lich Lord") for m in D.moves(s.g)))
@tryit("avatar")
def _():
    s = Scene(hand=["Burning Sun's Avatar"], theirs=["Mogg Fanatic"], colours="R").cast("Burning Sun's Avatar")
    g = s.g; g.obj; s.pick("Mogg Fanatic") if g.ask.kind == "target" else None
    show("Avatar aimed at Fanatic: who answers", g.ask.seat, g.ask.kind)
    m = next(m for m in D.moves(g) if m[0] == "act" and m[3] == ("p1",)); D.apply(g, m)
    show("Avatar's target gone in answer: their life (17)", s.life[1])
@tryit("gearhulk mentor")
def _():
    s = Scene(hand=["Verdurous Gearhulk"], mine=["Conclave Mentor"], colours="G").cast("Verdurous Gearhulk")
    s.pick(*["Verdurous Gearhulk"]*4); show("Gearhulk with Mentor, all four on itself (9/9)", s.size("Verdurous Gearhulk"))
@tryit("evoke blink")
def _():
    s = Scene(hand=["Mulldrifter", "Ephemerate"], colours="WU", lands=5).cast("Mulldrifter", how="evoke")
    show("Evoke Mulldrifter with Ephemerate in hand: asked?", s.ask.kind, s.ask.window, s.zone("Mulldrifter"), len(s.names("hand")))
@tryit("ragavan sac")
def _():
    s = Scene(mine=["Kari Zev, Skyship Raider", "Goblin Bombardment"], colours="R").attack("Kari Zev, Skyship Raider")
    show("Kari Zev, Bombardment after damage: asked?", s.ask.kind, s.ask.window, s.g.step, s.count("Ragavan"))
    s.pass_(); show("  then", s.ask.kind, s.ask.window, s.g.step, s.count("Ragavan"), s.life)
@tryit("mentor LKI")
def _():
    s = Scene(hand=["Fumigate"], mine=["Angel of Invention", "Conclave Mentor"]).cast("Fumigate")
    show("Fumigate kills Angel of Invention and Mentor: life 20+2+3", s.life)
    s = Scene(hand=["Fumigate"], mine=["Conclave Mentor", "Angel of Invention"]).cast("Fumigate"); show("  other order", s.life)
@tryit("cascade kicker")
def _():
    s = Scene(hand=["Shardless Agent"], library=["Into the Roil"], theirs=["Vorstclaw"], colours="UG", lands=8).cast("Shardless Agent")
    show("Shardless into Roil, five lands left: kicked offered", [o for o in s.ask.options])
@tryit("equip clone")
def _():
    s = Scene(mine=["Bonesplitter", "Soul Warden", "Smuggler's Copter"]); s.use("Smuggler's Copter") if any(m[0]=="act" and m[1]==s.id("Smuggler's Copter") for m in D.moves(s.g)) else None
    show("copter crewed", D.is_creature(s.obj("Smuggler's Copter")))
@tryit("charm artifact")
def _():
    s = Scene(hand=["Boros Charm"], mine=["Loxodon Warhammer"], theirs=["Thrashing Brontodon"], colours="RW").cast("Boros Charm", mode=1)
    show("Boros Charm: Warhammer destroyed after it (0)", D.destroy(s.g, [s.id("Loxodon Warhammer")]))
@tryit("glory")
def _():
    s = Scene(mine=["Glorybringer"], theirs=["Mogg Fanatic"], colours="R").attack("Glorybringer")
    g = s.g; print(g.ask.kind, g.ask.options); D.apply(g, ("pick", s.id("Mogg Fanatic"))); 
    m = next(m for m in D.moves(g) if m[0] == "act" and m[3] == ("p1",)); D.apply(g, m)
    show("Glorybringer exerted, target gone in answer: stays tapped (mark)", s.obj("Glorybringer").marks)
@tryit("addendum")
def _():
    s = Scene(hand=["Unbreakable Formation", "Soul Warden"], mine=["Lone Missionary"], their_hand=["Mana Leak"], their_lands=0)
    show("n/a", "")
@tryit("undying steal")
def _():
    s = Scene(hand=["Claim the Firstborn", "Carrion Feeder"], theirs=["Strangleroot Geist"], colours="BR")
    s.cast("Carrion Feeder").cast("Claim the Firstborn", "Strangleroot Geist").use("Carrion Feeder").pick("Strangleroot Geist")
    show("Stolen Geist given up: back with its owner", s.obj("Strangleroot Geist").ctl, s.obj("Strangleroot Geist").plus)
@tryit("cycle")
def _():
    s = Scene(hand=["Unearth"], colours="B"); show("Unearth: moves", [m for m in D.moves(s.g) if m[1:2]==(s.id("Unearth"),)])
