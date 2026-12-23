"""The site with set-up draft matches by seed (scratch)."""
import os, sys
sys.path.insert(0, os.getcwd())
import uvicorn
from src.table.games import draft as T
from src.engine import draft_core as D
from src.ai.draft.port import DraftGame
from src.table.game import Dealt
from tests.draft.scene import Scene

def theirs_turn(s, main="main1"):
    g = s.g; g.active, g.step, g.ask, g.passed = 1, main, None, 0
    D.advance(g)
    return g
def lands(g, colours):
    n = 0
    for i in g.bf:
        o = g.obj[i]
        if o.card.land and o.ctl == 1:
            o.card = D.card_named(D.BASICS[colours[n % len(colours)]] if hasattr(D, "BASICS") else {"R": "Mountain", "B": "Swamp", "U": "Island", "G": "Forest", "W": "Plains"}[colours[n % len(colours)]]); n += 1
def bombard():
    s = Scene(hand=["Fatal Push", "Vicious Offering", "Sower of Temptation"], mine=["Faerie Seer", "Hypnotic Specter", "Carrion Feeder", "Sower of Temptation"], theirs=["Goblin Bombardment", "Vorstclaw"], their_lands=3, colours="UB", lands=5)
    lands(s.g, "RB"); g = theirs_turn(s); g.wary = 1
    D.apply(g, ("act", s.id("Goblin Bombardment"), 0, (s.id("Faerie Seer"),))); return g
def cast(name, at, their, mine=("Baleful Strix", "Attended Knight", "Looter il-Kor"), hand=("Swords to Plowshares", "Mana Leak"), colours="WU"):
    def make():
        s = Scene(hand=hand, mine=mine, theirs=their, their_hand=[name], their_lands=7, colours=colours, lands=5)
        lands(s.g, "RB"); g = theirs_turn(s); g.wary = 1
        aim = s.id(at)
        m = [m for m in D.moves(g) if m[0] == "cast" and g.obj[m[1]].card.name == name and (not m[3] or m[3] == (aim,))]
        D.apply(g, m[0]); return g
    return make
def chupa():
    g = cast("Ravenous Chupacabra", "Attended Knight", ("Midnight Reaper",))()
    for _ in range(6):
        a = g.ask
        if a.kind == "respond" and g.stack and g.stack[-1].kind != "spell": break
        D.apply(g, D.PASS if a.kind == "respond" else ("pick", next(o for o in a.options if isinstance(o, str) and g.obj[o].card.name == "Attended Knight")))
    return g
def leak():
    s = Scene(hand=["Attended Knight", "Swords to Plowshares", "Mana Leak"], mine=["Baleful Strix"], theirs=["Midnight Reaper"], their_hand=["Mana Leak"], their_lands=4, colours="WU")
    s.g.wary = 1; g = s.g
    D.apply(g, next(m for m in D.moves(g) if m[0] == "cast" and g.obj[m[1]].card.name == "Attended Knight"))
    if g.ask.seat == 0: D.apply(g, D.PASS)
    D.apply(g, next(m for m in D.moves(g) if m[0] == "cast"))
    return g
def rishkar():
    s = Scene(hand=["Rishkar, Peema Renegade", "Kokusho, the Evening Star"], mine=["Mist-Syndicate Naga", "Fallen Shinobi"], theirs=["Thraben Inspector", "Healer's Hawk", "Cloudgoat Ranger"], colours="GB")
    s.cast("Rishkar, Peema Renegade"); return s.g
def sailor():
    s = Scene(hand=["Spectral Sailor"], mine=["Baleful Strix"], theirs=["Healer's Hawk", "Cloudgoat Ranger"], their_lands=2, colours="UB")
    g = theirs_turn(s); return g
def glory():
    s = Scene(hand=["Doom Blade"], mine=["Attended Knight", "Baleful Strix"], theirs=["Glorybringer"], their_lands=5, colours="WB")
    lands(s.g, "R"); g = theirs_turn(s); return g
SCENES = {k * 2: f for k, f in ({990001: bombard, 990002: cast("Burst Lightning", "Baleful Strix", ("Midnight Reaper",)), 990003: cast("Flame Slash", "Attended Knight", ("Midnight Reaper",)),
          990004: chupa, 990005: rishkar, 990006: sailor, 990007: glory, 990008: cast("Burst Lightning", "me", ("Midnight Reaper",)),
          990009: cast("Burst Lightning", "Looter il-Kor", ("Midnight Reaper",)), 990010: leak}).items()}
deal = T.DraftTable.deal
def scene(self, setup):
    if setup.seed not in SCENES: return deal(self, setup)
    g = SCENES[setup.seed]()
    people = tuple(x for x in (setup.you, setup.guest) if x is not None)
    bots = {seat: self.bot(seat, setup.decks[k], setup.level, setup.seed) for k, seat in enumerate(T.SEATS) if k not in people}
    return Dealt(DraftGame(g, people), T.SEATS, bots)
if __name__ == "__main__":
    T.DraftTable.deal = scene
    from laid import socket_app
    uvicorn.run(socket_app, host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
