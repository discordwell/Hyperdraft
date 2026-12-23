"""The fullest positions of the four games, made from the cards of the served decks: ``full(game, k)`` -> (match, seat to move, its deck)."""
import importlib, os, random

WORSE = os.environ.get("WORSE") == "1"  # laid out on purpose, instead of full ones by chance


def _registry(game):
    return importlib.import_module(f"src.ai.{game}.registry")


def full(game, k, decks=None):
    if game + "_worse" in globals() and WORSE:
        return globals()[game + "_worse"](k)
    r = random.Random(f"{game}:{k}")
    pairs = _registry(game).pairings()
    a, b = decks or pairs[k % len(pairs)]
    never = lambda seat: None
    m = _registry(game).build_match(900_000 + k, a, b, never, never)
    return globals()[game](m.game, r, a, b)


def depths(game, r, a, b):
    from src.cards.depths.fleets import FLEETS
    from src.engine import depths_core as C
    sea, me = game.sea, r.randrange(2)
    sea.active, sea.turn = me, 2 * r.randint(4, 9) + me + 1
    crowd = [r.choice((C.PERISCOPE, C.MID, C.DEEP)) for _ in range(2)]  # where most of them lie
    for i, deck in enumerate((a, b)):
        side, n = sea.sides[i], 0
        cards = [(h.id, h.card) for h in side.hand + side.library]
        r.shuffle(cards)
        side.torpedoes, side.sonar, side.hand, side.library, side.standing, side.wreck = 10, 10, [], [], [], []
        water = r.randint(8, 18)
        for id_, card in cards:
            if card.kind in (C.BOAT, C.MINE) and n < water:
                room = [d for d in range(card.top, card.floor + 1) if sea.has_room(i, d)]
                if room:
                    near = [d for d in crowd if d in room]
                    boat = C.Boat(id_, card, i, r.choice(near) if near and r.random() < .8 else r.choice(room), n + 1, max(1, sea.turn - 2 * r.randint(1, 4) - (i != me)))
                    boat.fresh, boat.loaded = False, r.random() < .85
                    boat.known = card.shows or r.random() < .1
                    boat.found = boat.known and r.random() < .5
                    sea.boats[id_] = boat
                    n += 1
                    continue
            if card.kind == C.STANDING and r.random() < .6:
                side.standing.append(C.Held(id_, card))
            elif len(side.hand) < 10:
                side.hand.append(C.Held(id_, card))
            else:
                side.library.append(C.Held(id_, card))
        side.contacts = n
        flag = sea.boats[C.FLAG_IDS[i]]
        flag.damage, flag.depth, flag.found = r.randint(0, 20), r.randint(1, flag.card.floor), r.random() < .5
        flag.fresh = False
    sea.shift = -2 if r.random() < .5 else 0
    sea._gather_auras()
    sea.relight()
    from src.ai.depths import win
    foe = sea.boats[C.FLAG_IDS[1 - me]]  # a win that is nearly in reach is what a search looks for longest
    least, most = win._at_once(sea), win.most(sea)
    foe.damage = foe.card.hull - max(1, min(foe.card.hull, round(least + r.uniform(0.1, 1.0) * (most - least))))
    return game, ("p1", "p2")[me], (a, b)[me]


def finance(f, r, a, b):
    from src.engine import finance_core as C
    me = r.randrange(2)
    f.first, f.active, f.phase, f.turn, f.sent = r.randrange(2), me, "main", 0, []
    f.turn = 2 * r.randint(4, 8) + 1 + (me != f.first)
    f.day = (f.turn - 1) // 2
    for i, s in enumerate(f.seats):
        cards = s.hand + s.library
        r.shuffle(cards)
        s.hand, s.library, s.discard, s.cash, s.cash_most, s.capital = [], [], [], r.choice((5, 8, 12)), 5, r.randint(4, 40)
        traders = r.randint(6, 8)
        for cid, card in cards:
            if card.kind == C.TRADER and len(s.floor) < traders:
                p = C.Piece(cid, card, i, i)
                p.new, p.debt = False, r.randint(0, card.credit)
                p.attack += r.choice((0, 0, 1, 3))
                p.health += r.choice((0, 0, 1, 3))
                p.spent = i != me and r.random() < .15
                s.floor.append(p)
            elif card.kind == C.FIXTURE and len(s.fixtures) < 4 and r.random() < .8:
                p = C.Piece(cid, card, i, i)
                p.new, p.mark = False, r.randint(0, 5)
                s.fixtures.append(p)
            elif card.kind == C.HIDDEN and len(s.hidden) < 3 and card not in [h.card for h in s.hidden]:
                s.hidden.append(C.Piece(cid, card, i, i))
            elif len(s.hand) < 9:
                s.hand.append((cid, card))
            else:
                s.library.append((cid, card))
    from src.ai.finance import win
    f.seats[1 - me].capital = max(1, round(win.reach(f, me) + r.uniform(-8, 13)))
    f.active = 1 - me
    f.seats[me].capital = max(1, round(win.reach(f, 1 - me) + r.uniform(-6, 15)))
    f.active = me
    return f, ("p0", "p1")[me], (a, b)[me]


def clankers(game, r, a, b):
    from src.engine import clankers_core as C
    s, me = game.state, r.randrange(2)
    s.phase, s.active, s.turn = "main", me, 2 * r.randint(5, 11) + 1 + me
    for i, q in enumerate(s.seats):
        ids = q.hand + q.lib
        r.shuffle(ids)
        q.hand, q.lib, q.life, q.compute = [], [], r.randint(5, 40), 10
        robots, parts = r.randint(6, 12), []
        for x in ids:
            c = s.names[x]
            if c.kind == C.CHASSIS and len(q.floor) < robots:
                q.floor.append(C.Robot(x, c))
            elif c.kind in C.PARTS and r.random() < .55:
                parts.append((x, c))
            elif c.kind == C.MACHINE and len(q.machines) < 3:
                q.machines.append(C.Piece(x, c))
            elif c.kind == C.PROGRAM and r.random() < .3:
                q.spent.append(x)
            elif len(q.hand) < 10:
                q.hand.append(x)
            else:
                q.lib.append(x)
        while len(q.floor) < robots:
            q.floor.append(C.Robot(C.new_id(s), C.card("Tinkerling")))
        for x, c in parts:
            on = [o for o in q.floor if C.free_mounts(o) >= c.size]
            if on and r.random() < .8:
                r.choice(on).parts.append(C.Piece(x, c))
            elif len(s.yard) < 10:
                s.yard.append(C.Piece(x, c))
            else:
                q.lib.append(x)
        for o in q.floor:
            o.fresh = False
            o.ready = r.random() < .9
            if r.random() < .3:
                o.dmg = r.randint(0, max(0, o.card.body - 1))
    from src.ai.clankers import win
    q = s.seats[1 - me]
    q.life = max(1, min(60, round(q.life - win.left(s, me) + r.uniform(-6, 16))))
    return game, C.SEATS[me], (a, b)[me]


def scp(game, r, a, b):
    from src.engine import scp_core as C
    s, me = game.site, r.randrange(2)
    s.seat, s.turn, s.acts = me, 2 * r.randint(6, 20) + 1 + me, C.ACTIONS[me] + r.randint(0, 2)
    s.money, s.once, s.flags = [r.randint(5, 30), r.randint(5, 30)], set(), {}
    pool = [s.hand[i] + s.deck[i] for i in (0, 1)]
    for p in pool:
        r.shuffle(p)
    s.hand, s.deck = [[], []], [[], []]
    laid, doors = r.randint(3, 4), r.randint(4, 12)
    for c in pool[C.GUARDS]:
        card = s.cards[c]
        if card.door and doors:
            place = r.choice([p for p, cell in enumerate(s.cells) if len(cell.doors) < C.DOORS_EACH] or [-1])
            if place >= 0:
                s.cells[place].doors.append(c)
                doors -= 1
                if r.random() < .4:
                    s.shut.add(c)
                continue
        free = [p for p in range(1, len(s.cells)) if s.cells[p].card < 0]
        if card.kind in (C.MONSTER, C.TRAP) and laid and free:
            cell = s.cells[r.choice(free)]
            cell.card, cell.heat, cell.laid, laid = c, r.randint(0, 5), s.turn - r.randint(1, 6), laid - 1
        elif card.kind == C.POST and r.random() < .7:
            s.table[C.GUARDS].append(c)
        elif card.kind == C.MONSTER and len(s.won[0]) + len(s.won[1]) < 4 and r.random() < .3:
            side = r.randrange(2)
            if s.score[side] + card.worth < C.TARGET[side]:
                s.score_up(side, c)
                continue
            s.hand[C.GUARDS].append(c)
        elif len(s.hand[C.GUARDS]) < 10:
            s.hand[C.GUARDS].append(c)
        else:
            s.deck[C.GUARDS].append(c)
    for c in pool[C.THIEVES]:
        card = s.cards[c]
        if card.kind in (C.CREW, C.GEAR) and len(s.table[C.THIEVES]) < 9 and r.random() < .7:
            s.table[C.THIEVES].append(c)
        elif len(s.hand[C.THIEVES]) < 10:
            s.hand[C.THIEVES].append(c)
        else:
            s.deck[C.THIEVES].append(c)
    for cell in s.cells:
        if cell.card >= 0 and r.random() < .5:
            s.seen.add(cell.card)
    for side in (0, 1):
        s.score[side] = min(C.TARGET[side] - 1, max(s.score[side], C.TARGET[side] - r.randint(1, 5)))
    return game, ("guards", "thieves")[me], (a, b)[me]


# ------------------------------------------------------------------ laid out on purpose
def depths_worse(k):
    """Ten dark boats of the Silent fleet that cost the same, six at one depth, before a full side with everything that meets them."""
    from src.cards.depths.fleets.decks import FLEETS
    from src.engine import depths_core as C
    r = random.Random(f"depths worse:{k}")
    mine = ("carrier", "wolfpack", "deep", "silent")[k % 4]
    me = k // 4 % 2
    decks = [mine, "silent"] if me == 0 else ["silent", mine]
    never = lambda seat: None
    game = _registry("depths").build_match(900_000 + k, *decks, never, never).game
    sea = game.sea
    sea.active, sea.turn = me, 2 * r.randint(6, 9) + me + 1
    where = [C.DEEP] * 6 + [C.MID] * 6
    for i in (0, 1):
        side = sea.sides[i]
        cards = [(h.id, h.card) for h in side.hand + side.library]
        r.shuffle(cards)
        side.torpedoes, side.sonar, side.hand, side.library, side.standing, side.wreck = 10, 10, [], [], [], []
        n = 0
        if i != me:
            cards.sort(key=lambda x: (x[1].kind != C.BOAT, x[1].shows, x[1].torpedoes != 2, r.random()))
        else:
            cards.sort(key=lambda x: (x[1].kind == C.BOAT, x[1].name not in ("Star Shell", "Dawn Sortie", "Charge Pattern", "Periscope Sweep", "Nightfall")))
        for id_, card in cards:
            if card.kind in (C.BOAT, C.MINE) and n < (12 if i != me else 10):
                room = [d for d in range(card.top, card.floor + 1) if sea.has_room(i, d)]
                if i != me:
                    room = [d for d in where[n:n + 1] if d in room] or room
                if room:
                    boat = C.Boat(id_, card, i, room[0] if i != me else r.choice(room), n + 1, max(1, sea.turn - 2 - (i != me)))
                    boat.fresh, boat.loaded, boat.known = False, True, i == me or card.shows
                    boat.found = False
                    sea.boats[id_] = boat
                    n += 1
                    continue
            (side.hand if len(side.hand) < 10 and i == me else side.library).append(C.Held(id_, card))
        side.contacts = n
        flag = sea.boats[C.FLAG_IDS[i]]
        flag.damage, flag.depth, flag.found, flag.fresh = 0, r.randint(1, flag.card.floor), False, False
    sea.shift = -2 if k % 3 else -1
    sea._gather_auras()
    sea.relight()
    from src.ai.depths import win
    foe = sea.boats[C.FLAG_IDS[1 - me]]
    least, most = win._at_once(sea), win.most(sea)
    foe.damage = foe.card.hull - max(1, min(foe.card.hull, round(least + r.uniform(0.3, 1.0) * (most - least))))
    return game, ("p1", "p2")[me], mine
