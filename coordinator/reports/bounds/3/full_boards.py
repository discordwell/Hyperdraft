"""Boards as full as the served decks can make them, many of them, and what Hard spends on its first moves there by the
table's clock.   python full_boards.py <mtg|draft|pokemon> <first> <n> <out.jsonl> [noclock]"""
import json, os, random, resource, signal, sys, time
sys.path.insert(0, os.getcwd()); sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from measure import rss, fresh_top
from src.ai.core.uncollected import uncollected
from src.table.patience import Patience, on_the_clock

LIMIT = 240

def magic(rng):
    from src.ai.mtg import registry as R, port as P
    from src.ai.mtg.bot import Bot
    from src.engine.types import CardType as T
    from src.cards import ALL_CARDS
    from src.decks.deck import load_deck
    from tests.table import mtg_table as M
    names = list(R._decks())
    pair = [rng.choice(names) for _ in "ab"]
    if rng.random() < 0.6:     # the two decks with planeswalkers, and those with the most creatures
        pair = [rng.choice([n for n in names if any(w in n for w in ("landfall", "simulacrum", "ouroboroid", "golgari", "mono_red"))]) for _ in "ab"]
    sides = []
    for name in pair:
        cards = load_deck(ALL_CARDS, R._decks()[name])
        for c in cards:
            M.CARDS.setdefault(c.name, c)
        of = lambda t: [c.name for c in cards if t in c.characteristics.types]
        bodies, lands = of(T.CREATURE), of(T.LAND)
        rng.shuffle(bodies); rng.shuffle(lands)
        others = [c.name for c in cards if c.name not in bodies and c.name not in lands and T.INSTANT not in c.characteristics.types and T.SORCERY not in c.characteristics.types and T.PLANESWALKER not in c.characteristics.types]
        board = [(b, {"counters": {"+1/+1": rng.randint(1, 5)} if rng.random() < 0.6 else {}}) for b in bodies[:rng.randint(8, 14)]]
        board += [(w, {"counters": {"loyalty": rng.randint(3, 7)}}) for w in sorted(set(of(T.PLANESWALKER)))[:1]]
        board += rng.sample(others, min(2, len(others))) + lands[:rng.randint(7, 12)]
        rest = [c.name for c in cards]; rng.shuffle(rest)
        n = rng.randint(4, 10)
        sides.append({"board": board, "life": rng.randint(5, 40), "hand": rest[:n], "graveyard": rest[n:n + rng.randint(0, 25)], "library": rest[35:60]})
    active = rng.choice(["you", "foe"])
    g, you, foe = M.lay(sides[0], sides[1], active=active, at=rng.choice(["main1", "main1", "begin_combat"]))
    bots = {s: Bot(s, "hard", random.Random(rng.random())) for s in (you, foe)}
    return g, P.PORT, bots, pair

def draft(rng):
    """Two colours a side of the cube, ten lands, eight to fourteen creatures, cards that change them on top."""
    from src.ai.draft.port import PORT, DraftGame, SEATS
    from src.ai.draft import registry as R
    from src.cards import cube
    from src.engine import draft_core as D
    g = D.Game(rng.randint(1, 10**6))
    g.turn, g.active, g.step, g.log = 9, rng.randint(0, 1), "main1", []
    pair = []
    for seat in (0, 1):
        colours = "".join(rng.sample("WUBRG", 2))
        pair.append(colours)
        pool = [D.card_named(n) for n in cube.CUBE]
        pool = [c for c in pool if not set(c.colors) - set(colours) and "Land" not in c.types]
        bodies = [c for c in pool if "Creature" in c.types]
        rng.shuffle(bodies)
        rest = [c for c in pool]; rng.shuffle(rest)
        def put(card, zone):
            oid = D.new_id(g)
            o = g.obj[oid] = D.Obj(oid, card, seat, zone)
            if zone == "bf":
                o.since = 1; g.bf.append(oid)
            else:
                getattr(g, zone)[seat].append(oid)
            return o
        for k in range(rng.randint(6, 12)):
            put(D.card_named(cube.BASICS[colours[k % 2]]), "bf")
        for c in bodies[:rng.randint(8, 14)]:
            o = put(c, "bf")
            if rng.random() < 0.6:
                o.plus = rng.randint(1, 5)
        for c in rest[:rng.randint(4, 10)]:
            put(c, "hand")
        for c in rest[20:20 + rng.randint(0, 12)]:
            put(c, "grave")
        for c in rest[40:60] + [D.card_named(cube.BASICS[colours[0]])] * 5:
            put(c, "lib")
        g.life[seat] = rng.randint(4, 30)
    g.known = (frozenset(g.hand[0]), frozenset(g.hand[1]))
    D.advance(g)
    game = DraftGame(g)
    return game, PORT, {s: R.BOTS["hard"](rng.randint(1, 10**6), "")(s) for s in SEATS}, pair

def pokemon(rng):
    """Six Pokemon a side of a served deck, most of them grown and with Energy, ten to sixteen cards in hand, few prizes left."""
    from src.ai.pokemon import registry as R
    from src.ai.pokemon.port import PORT, SEATS
    from src.cards.pokemon.printed.cards import CARDS
    from tests.cards.pokemon.test_printed_cards import position
    decks = sorted({d for p in R.pairings() for d in p})
    pair = [rng.choice(decks) for _ in "ab"]
    sides, hands, piles = [], [], []
    for name in pair:
        cards = R.deck_list(name)
        mons = [c for c in cards if CARDS[c].kind == "pokemon"]
        types = [c[0] if not c.startswith("Darkness") else "D" for c in cards if CARDS[c].kind == "energy"]
        rng.shuffle(mons); rng.shuffle(cards)
        side = []
        for m in mons[:6]:
            side.append((m, "".join(rng.choice(["R", "W", "G", "L", "P", "D"]) for _ in range(rng.randint(0, 4))), rng.randrange(0, 6) * 10))
        n = rng.randint(6, 16)
        sides.append(side); hands.append(tuple(cards[:n])); piles.append(tuple(cards[n:n + 25]))
    g = position(sides[0], sides[1], hand=hands[0], deck=piles[0], prizes=(rng.randint(1, 5), rng.randint(1, 5)))
    return g, PORT, {s: R.BOTS["hard"](rng.randint(1, 10**6), "")(s) for s in SEATS}, pair

def one(game, seed, clock):
    rng = random.Random(seed)
    g, port, bots, pair = {"mtg": magic, "draft": draft, "pokemon": pokemon}[game](rng)
    rows = []
    class Slow(BaseException): pass
    def ring(*_): raise Slow
    signal.signal(signal.SIGALRM, ring)
    for k in range(6):
        d = port.decision(g)
        if d is None:
            break
        signal.alarm(LIMIT)
        t, what = time.process_time(), "list"
        listing = spent = None
        fresh_top(); before, _ = rss()
        try:
            n = len(port.legal(g, d)); listing = time.process_time() - t
            what, t = "bot", time.process_time()
            if clock:
                on_the_clock(bots[d.seat], Patience("hard"))
            elif game == "draft":
                bots[d.seat].clock = lambda: 0.0
            with uncollected():
                a = bots[d.seat].decide(g, d, port)
            spent = time.process_time() - t
        except Slow:
            rows.append([k, d.kind, what, "STOPPED", LIMIT]); break
        finally:
            signal.alarm(0)
        rows.append([k, d.kind, n, round(listing, 2), round(spent, 2), round((rss()[1] - before) / 1024), a.id[:50]])
        if d.kind == "attack" and seed % 2:     # everybody, so that the other side has the most to think about
            a = max(port.legal(g, d), key=lambda m: len(m.id))
        if not port.apply(g, a).ok:
            break
    return {"seed": seed, "pair": pair, "rows": rows}

if __name__ == "__main__":
    game, first, n, out = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]
    for seed in range(first, first + n):
        pid = os.fork()
        if pid == 0:
            resource.setrlimit(resource.RLIMIT_AS, (3 << 30, 3 << 30))
            try:
                row = one(game, seed, len(sys.argv) < 6)
            except BaseException as e:
                import traceback
                row = {"seed": seed, "err": traceback.format_exc()[-600:], "rows": []}
            with open(out, "a") as f:
                f.write(json.dumps(row) + "\n")
            os._exit(0)
        os.waitpid(pid, 0)
