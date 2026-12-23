"""full.py <game> <how many> <first seed, or seeds with commas> <what,what...> <out.jsonl>: the fullest positions one can lay out, and what a decision costs there.

what: ``hard`` and ``regular`` (without a clock), ``clock`` (Hard by the table's clock), ``rclock``, ``guest`` (what a visiting AI is told,
``thinking.best`` in 8 seconds), ``lines`` (its lines alone, for which
``think`` has 3 seconds), ``board`` (the board drawn for the side to move)."""
import json, random, sys, time
from common import game, limit, measured


def hearthstone(rng):
    from src.ai.hearthstone.port import Hearth
    from src.cards.hearth.decks import CLASSES, deck
    from src.engine import hearthstone_core as C
    decks = [rng.choice(CLASSES), rng.choice(CLASSES)]
    g = C.new_game((deck(decks[0]), deck(decks[1])), rng.getrandbits(30))
    g.phase, g.turn, g.active = "main", rng.randint(14, 40), rng.randrange(2)
    for seat, s in enumerate(g.sides):
        pool = s.deck + s.hand
        rng.shuffle(pool)
        take = lambda ok, n: [pool.pop(i) for i in reversed([i for i, c in enumerate(pool) if ok(c)][:n])]
        s.board = []
        for c in take(lambda c: c.d.kind == "minion", rng.choice((6, 6, 5, 4, 3))):
            m = C.Minion(c.id, c.d)
            g._sized(seat, m)
            m.sick, m.hp = False, max(1, m.hp - rng.choice((0, 0, 1, 2)))
            s.board.append(m)
        s.hearth = [C.Stone(c, c.d.is_trap) for c in take(lambda c: c.d.is_trap, rng.choice((0, 3, 7)))]
        s.hearth += [C.Stone(c, c.d.is_trap) for c in take(lambda c: True, 9 - len(s.hearth))]
        s.hand = take(lambda c: True, rng.choice((10, 10, 9, 7)))
        s.grave, s.deck = take(lambda c: True, rng.choice((0, 2))), pool
        s.life, s.armor = rng.randint(5, 30), rng.choice((0, 0, 5, 12))
        s.mana = 10 if seat == g.active else 0
        s.taken, s.melted, s.tended = rng.randint(1, 9), rng.randint(0, 6), ""
    return Hearth(g), decks


def kindling(rng):
    from src.ai.kindling.port import new_game
    from src.cards.kindling import BOOK, DECKS
    from src.engine import kindling_core as C
    decks = [rng.choice(list(DECKS)), rng.choice(list(DECKS))]
    game = new_game(tuple(decks), rng.getrandbits(30))
    st = game.st
    st.phase, st.turn, st.active, st.ending = "main", rng.randint(10, 30), rng.randrange(2), 0
    for i, s in enumerate(st.sides):
        pool = s.deck + s.hand
        rng.shuffle(pool)
        take = lambda ok, n: [pool.pop(k) for k in reversed([k for k, h in enumerate(pool) if ok(h)][:n])]
        out = []
        for id, card in take(lambda h: h[1].kind == C.KIN, C.BENCH + 1):
            b = C.Being(id, card, rng.randint(1, 5))
            for _ in range(rng.choice((0, 0, 1, 1, 2))):
                forms = BOOK.grows.get(b.form.id, ())
                if forms:
                    f = rng.choice(forms)
                    b.past, b.form = (*b.past, b.form), f
            b.lights = tuple(rng.choice(DECKS[decks[i]].lights) for _ in range(rng.randint(0, 5)))
            b.hurt = rng.randint(0, max(0, C.health(st, b) - 1))
            out.append(b)
        s.front, s.bench = out[0], out[1:]
        s.ghosts = []
        for id, card in take(lambda h: h[1].kind == C.KIN, rng.choice((0, 2, 4))):
            forms = BOOK.grows.get(card.id, ())
            s.ghosts.append((id, rng.choice((card, *forms)), card))
        s.hand = take(lambda h: True, rng.choice((6, 10, 14, 18)))
        s.pile = take(lambda h: True, rng.choice((0, 5)))
        s.deck, s.candles, s.fed, s.feeds, s.charms = pool, rng.randint(1, 6), 0, rng.choice((1, 1, 2, 5)), 0
    return game, decks


def minecraft(rng):
    from src.ai.minecraft.port import new_game
    from src.cards.minecraft.world import DECKS
    from src.engine import minecraft_core as C
    decks = [rng.choice(list(DECKS)), rng.choice(list(DECKS))]
    game = new_game((DECKS[decks[0]], DECKS[decks[1]]), rng.getrandbits(30))
    w = game.world
    w.turn, w.log = rng.randint(8, 40), None
    w.me = w.turn % 2
    w.torch = [rng.random() < 0.5 for _ in range(3)]
    w.fog = w.turn + 2 if rng.random() < 0.2 else 0
    names = dict(w.names)
    for seat, s in enumerate(w.seats):
        pool = [*s.hand, *s.library]
        rng.shuffle(pool)
        take = lambda ok, n: [pool.pop(k) for k in reversed([k for k, c in enumerate(pool) if ok(w.card(c))][:n])]
        mobs = take(lambda c: c.mob, rng.choice((12, 12, 10, 8, 5)))
        for n in range(rng.choice((0, 0, 3))):  # tokens beside them
            w.tokens += 1
            t = f"t{w.tokens}"
            names[t] = "Village Guard" if decks[seat] in ("builder", "miner") else "Zombie Child"
            w.names = names
            mobs.append(t)
        for q, c in zip(rng.sample([q for q in range(9) if not w.grid[seat][q]], 5), take(lambda c: c.kind in (C.BLOCK, C.BUILDING), rng.choice((0, 2, 4)))):
            p = C.Piece(c, w.card(c), seat)
            p.sq, p.fresh = q, False
            w.grid[seat][q], w.pieces[c] = c, p
        for c in mobs:
            p = C.Piece(c, w.card(c), seat)
            p.fresh, p.hp = False, max(1, p.hp - rng.choice((0, 0, 1)))
            free = [q for q in range(9) if not w.grid[1 - seat][q]]
            lanes = [n for n in range(3) if C.room(w, seat, n)]
            if p.card.kind == C.MONSTER and free and (rng.random() < 0.2 or not lanes):
                p.sq = rng.choice(free)
                w.grid[1 - seat][p.sq] = c
            elif lanes:
                p.lane = rng.choice(lanes)
            else:
                continue
            w.pieces[c] = p
        s.hand = take(lambda c: True, rng.choice((10, 10, 8)))
        s.library = tuple(pool)
        s.mats = [rng.choice((3, 6, 12, 20)) for _ in range(5)]
        s.depth, s.hp, s.oil = [rng.randint(1, 3) for _ in range(3)], rng.randint(4, 20), rng.choice((0, 0, 3, 6))
        s.acted, s.out, s.mined = False, None if seat == w.me else rng.choice((None, 0, 1, 2)), [False] * 3
    return game, decks


def cats(rng):
    from src.ai.cats import registry
    from src.engine import cat_house as E
    decks = list(rng.choice(registry.pairings()))
    h = registry.build_match(rng.getrandbits(30), *decks, lambda s: None, lambda s: None).game
    stop = rng.randint(0, 34)
    while stop or len(E.legal(h)) < 2:
        if h.phase == E.OVER:
            return cats(rng)
        E.play(h, rng.choice(E.legal(h)))
        stop -= stop > 0
    return (h, decks) if h.phase != E.OVER else cats(rng)


def main():
    name, n, first, what, out = sys.argv[1], int(sys.argv[2]), [int(x) for x in sys.argv[3].split(",")], sys.argv[4].split(","), sys.argv[5]
    limit()
    reg, core, port = game(name)
    from src.table.game import table_game
    from src.table.patience import Patience, on_the_clock
    from src.table.thinking import best
    rules = table_game(name)
    for seed in first if len(first) > 1 else range(first[0], first[0] + n):
        try:
            g, decks = globals()[name](random.Random(seed))
        except Exception as e:
            print("no position", seed, repr(e), flush=True)
            continue
        d = port.decision(g)
        if d is None:
            continue
        seats = list(rules_seats(name))
        deck = decks[seats.index(d.seat)]
        told = {"game": name, "seed": seed, "decks": decks, "able": len(port.legal(g, d))}
        for w in what:
            def do():
                if w == "board":
                    return rules.board(g, d.seat)
                if w == "lines":
                    return rules.lines(g, d.seat, deck, 3.0, 5)
                if w == "guest":
                    return best(rules, g, d.seat, deck, 8.0, 5)
                bot = reg.BOTS["regular" if w[0] == "r" else "hard"](seed, deck)(d.seat)
                if "clock" in w:
                    on_the_clock(bot, Patience("regular" if w[0] == "r" else "hard"))
                return bot.decide(g, d, port)
            try:
                told[w] = measured(core, do)[1]
            except MemoryError:
                told[w] = "out of memory"
            except Exception as e:
                told[w] = repr(e)[:300]
        with open(out, "a") as f:
            f.write(json.dumps(told) + "\n")


def rules_seats(name):
    from importlib import import_module
    return import_module(f"src.ai.{'cat_house' if name == 'cats' else name}.port").SEATS


if __name__ == "__main__":
    main()
