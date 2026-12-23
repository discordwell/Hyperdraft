"""Draft positions laid on purpose. python draft_places.py <name>"""
import os, random, sys, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from measure import rss, fresh_top, counting, COPIES
counting("draft")
from src.ai.draft import registry as R
from src.ai.draft.port import PORT, DraftGame, SEATS
from src.ai.core.uncollected import uncollected
from src.table.patience import Patience, on_the_clock
from src.engine import draft_core as D
from src.cards import cube
from tests.draft.scene import Scene
NINJAS = ['Ninja of the Deep Hours', 'Prosperous Thief', 'Moon-Circuit Hacker', 'Moonsnare Specialist', 'Mist-Syndicate Naga', 'Okiba-Gang Shinobi', 'Throat Slitter', 'Dokuchi Silencer', 'Fallen Shinobi', 'Silver-Fur Master']
def bodies(colours, n, seed=1, small=False):
    cs = [c for c in map(D.card_named, cube.CUBE) if "Creature" in c.types and set(c.colors) <= set(colours)]
    random.Random(seed).shuffle(cs)
    if small: cs.sort(key=lambda c: c.p)
    return [f"{c.name}+{k % 4}" for k, c in enumerate(cs[:n])]
def rich(colours):    # instants and burn: much to answer with
    return [c.name for c in map(D.card_named, cube.CUBE) if set(c.colors) <= set(colours) and "Instant" in c.types]
PLACES = {
    "ninjas": lambda: Scene(hand=NINJAS[:8], mine=bodies("UB", 9, small=True), theirs=bodies("RG", 3), colours="UB", lands=12, their_life=30),
    "ninjas many": lambda: Scene(hand=NINJAS, mine=bodies("UB", 14, small=True), theirs=bodies("RG", 2), colours="UB", lands=16, their_life=60),
    "tricks": lambda: Scene(hand=rich("RW")[:10], mine=bodies("RW", 12), theirs=bodies("UG", 12), colours="RW", lands=14, their_life=40, their_lands=8, their_hand=rich("U")[:8]),
    "tricks low": lambda: Scene(hand=rich("RW")[:10], mine=bodies("RW", 12), theirs=bodies("UG", 12), colours="RW", lands=14, their_life=12, their_lands=8, their_hand=rich("U")[:8]),
    "blue": lambda: Scene(hand=rich("UB")[:10], mine=bodies("UB", 12), theirs=bodies("UG", 14), colours="UB", lands=14, their_life=20, their_lands=8, their_hand=rich("U")[:8], grave=bodies("UB", 12, 5) and [b.split("+")[0] for b in bodies("UB", 12, 5)]),
    "wide": lambda: Scene(hand=[], mine=bodies("RW", 14), theirs=bodies("UG", 14), colours="RW", lands=8, their_life=25),
}
if __name__ == "__main__":
    for name in sys.argv[1:] or PLACES:
        game = DraftGame(PLACES[name]().g)
        for clock in (True, False):
            for level in ("hard",):
                d = PORT.decision(game)
                bot = R.BOTS[level](3, "")(d.seat)
                if clock: on_the_clock(bot, Patience(level))
                else: bot.clock = lambda: 0.0
                fresh_top(); b, _ = rss(); COPIES[0] = 0; t = time.process_time()
                with uncollected():
                    a = bot.decide(game, d, PORT)
                print(name, d.kind, "clock" if clock else "no clock", round(time.process_time() - t, 2), "s", (rss()[1] - b) // 1024, "MB", COPIES[0], "copies", len(PORT.legal(game, d)), "listed", a.id[:60], flush=True)
