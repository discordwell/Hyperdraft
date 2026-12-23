"""Magic positions laid on purpose, from served cards. python magic_places.py <name> [seconds]: the list of moves the table asks
for, then Hard's decision without the table's clock and with it."""
import os, random, resource, signal, sys, time
sys.path.insert(0, os.getcwd())
from src.ai.mtg import port as P
from src.ai.mtg.bot import Bot
from src.ai.core.uncollected import uncollected
from src.table.patience import Patience, on_the_clock
from tests.table.mtg_table import lay

GROUND = ["Llanowar Elves", "Badgermole Cub", "Keen-Eyed Curator", "Formidable Speaker", "Ouroboroid", "Gene Pollinator",
          "Mightform Harmonizer", "Icetill Explorer", "Sentinel of the Nameless City", "Bristly Bill, Spine Sower", "Sunspine Lynx", "Hexing Squelcher"]
FLY = ["Deep-Cavern Bat", "Deep-Cavern Bat", "Qarsi Revenant", "Quantum Riddler", "Marang River Regent", "Nova Hellkite"]
FOREST, ISLAND, SWAMP, PLAINS = (["%s" % n] for n in ("Forest", "Island", "Swamp", "Plains"))

def attacked(fliers, ground, blockers):
    """You attack with fliers and ground creatures; the bot has ``blockers`` untapped ground creatures."""
    me = {"board": ["Swamp"] * 3 + FLY[:fliers] + ground, "life": 20}
    g, you, foe = lay(me, {"board": FOREST * 3 + GROUND[:blockers], "life": 20}, at="begin_combat")
    d = P.PORT.decision(g)
    while d.kind != "attack":
        P.PORT.apply(g, next(a for a in P.PORT.legal(g, d) if a.id == "pass"))
        d = P.PORT.decision(g)
    who = [i for i in g.state.zones["battlefield"].objects if g.state.objects[i].name in FLY[:fliers] + ground and g.state.objects[i].controller == you]
    r = P.PORT.apply(g, P.PORT.named(g, "attack:" + ",".join(f"{i}>{foe}" for i in who)))
    assert r.ok, r.reason
    while (d := P.PORT.decision(g)).kind != "block":
        P.PORT.apply(g, next(a for a in P.PORT.legal(g, d) if a.id == "pass"))
    return g

def full(mine, theirs, my_life=20, their_life=20, hand=(), lands=("Forest",) * 6 + ("Island",) * 4, their_lands=("Forest",) * 6, at="main1", grave=()):
    """The bot to move in its own first main phase (it is ``foe``)."""
    g, you, foe = lay({"board": [*their_lands, *theirs], "life": their_life}, {"board": [*lands, *mine], "life": my_life, "hand": list(hand), "graveyard": list(grave)}, active="foe", at=at)
    return g

PLACES = {
    "fly6": lambda: attacked(4, ["Mightform Harmonizer"], 6),
    "fly7": lambda: attacked(4, ["Mightform Harmonizer"], 7),
    "fly8": lambda: attacked(4, ["Mightform Harmonizer"], 8),
    "fly10": lambda: attacked(4, ["Mightform Harmonizer"], 10),
    "fly12": lambda: attacked(5, ["Mightform Harmonizer"], 12),
    "menace10": lambda: attacked(2, ["Harvester of Misery"], 10),
    "ground10": lambda: attacked(0, GROUND[:6], 10),
    "full10": lambda: full(GROUND[:10], GROUND[2:12], hand=["Craterhoof Behemoth", "Quantum Riddler", "Marang River Regent", "Nature's Rhythm", "Formidable Speaker", "Badgermole Cub", "Negate"]),
    "vivien": lambda: full(GROUND[:9] + [("Vivien Reid", {"counters": {"loyalty": 5}})], GROUND[2:11] + [("Vivien Reid", {"counters": {"loyalty": 5}})],
                           hand=["Mightform Harmonizer", "Fecund Greenshell", "Icetill Explorer", "Forest", "Sazh's Chocobo", "Earthbender Ascension"], lands=("Forest",) * 9, my_life=12, their_life=14),
    "ugin": lambda: full(GROUND[:10] + [("Vivien Reid", {"counters": {"loyalty": 5}}), ("Ugin, Eye of the Storms", {"counters": {"loyalty": 7}})],
                         GROUND[2:12] + [("Vivien Reid", {"counters": {"loyalty": 5}}), ("Ugin, Eye of the Storms", {"counters": {"loyalty": 7}})], my_life=12, their_life=14,
                         hand=["Mightform Harmonizer", "Fecund Greenshell", "Icetill Explorer", "Forest"], lands=("Forest",) * 9),
}
from src.engine.types import *  # noqa

def rss(top=False):
    for line in open("/proc/self/status"):
        if line.startswith("VmHWM" if top else "VmRSS"):
            return int(line.split()[1]) // 1024

if __name__ == "__main__":
    resource.setrlimit(resource.RLIMIT_AS, (3 << 30, 3 << 30))
    name, limit = sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 120
    level = sys.argv[3] if len(sys.argv) > 3 else "hard"
    g = PLACES[name]()
    d = P.PORT.decision(g)
    class Slow(BaseException): pass
    def ring(*_): raise Slow
    signal.signal(signal.SIGALRM, ring)
    def timed(what, f):
        signal.alarm(limit); a, t = rss(), time.process_time()
        try:
            got = f()
        except Slow:
            got = "STOPPED"
        signal.alarm(0)
        print(name, d.kind, what, round(time.process_time() - t, 2), "s", rss(True) - a, "MB", got if isinstance(got, str) else len(got) if isinstance(got, list) else got.id[:90], flush=True)
    timed("list", lambda: P.PORT.legal(g, d))
    def think(clock):
        b = Bot(d.seat, level, random.Random(1))
        if clock:
            on_the_clock(b, Patience(level))
        with uncollected():
            return b.decide(g, d, P.PORT)
    timed("bot, clock", lambda: think(True))
    timed("bot, no clock", lambda: think(False))
