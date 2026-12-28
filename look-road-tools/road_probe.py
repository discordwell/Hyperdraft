"""The road in one process: matches played to the end by a bot in the person's seat, takes tried with wrong lists, sizes of files."""
import json, random, sys, time
from collections import Counter
sys.path.insert(0, "~/wt/look-road")
from src.server.routes.road import _last_blow
from src.table.game import Setup, table_game
from src.table.match import Match
from src.table.road import Refused, Road, Walk

rules = table_game("hearthstone")
way = rules.way
dice = random.Random(5)
refused, bad, blows, worst_page, biggest = Counter(), [], Counter(), 0.0, 0

for n in range(300):
    walk = Walk(Road(f"{n:016x}", n, "hearthstone", dice.choice(rules.decks()).id, []), rules)
    while walk.phase != "over":
        due = walk.next_match(dice.randrange(2), "hard")
        for cards in due["lists"]:
            if any(k > way.most(c) for c, k in Counter(cards).items()) or len(cards) != len(way.list_of(walk.run.deck)):
                bad.append((n, "list", len(cards)))
        walk.began(0, "x" * 16)
        walk.ended(dice.random() < 0.9)
        if walk.phase == "take":
            lying, own = walk._beaten(walk.run.stops[-1])["cards"], [c for c, _ in walk.deck()]
            tries = [[(dice.choice(lying), dice.choice(own)) for _ in range(dice.randrange(5))] for _ in range(6)]
            tries += [[("nothing", own[0])], [(lying[0], "nothing")], [(own[0], own[0])] * 3, [(lying[0], own[0])] * 3, [("\ud800", own[0])]]
            dice.shuffle(tries)
            for swaps in [*tries, []]:
                before = json.dumps(walk.run.kept())
                try:
                    walk.take(swaps)
                except Refused as why:
                    refused[str(why)] += 1
                    if json.dumps(walk.run.kept()) != before:
                        bad.append((n, "changed by a refused take"))
                    continue
                want = Counter(own); want.subtract(g for _, g in swaps); want.update(t for t, _ in swaps)
                if +want != Counter(c for c, _ in walk.deck()):
                    bad.append((n, "deck", swaps))
                break
        t = time.perf_counter(); page = walk.page(); worst_page = max(worst_page, time.perf_counter() - t)
        json.dumps(page)
        biggest = max(biggest, len(json.dumps(walk.run.kept())))
        Walk(Road.of(json.loads(json.dumps(walk.run.kept()))), rules).page()
print("bad", bad[:5], "refused", dict(refused)); print("worst page ms", worst_page * 1e3, "largest road file", biggest)

until, played = time.monotonic() + 150, 0
while time.monotonic() < until:
    played += 1
    walk = Walk(Road(f"{played:016x}", played, "hearthstone", dice.choice(rules.decks()).id, []), rules)
    due = walk.next_match(0, "regular")
    match = Match("0" * 16, Setup("hearthstone", due["decks"], 0, "regular", due["seed"], {"lists": due["lists"], "run": "a" * 16}))
    walk.began(0, match.id)
    mine = rules.bot(match.you, due["decks"][0], "regular", 1)
    while not match.ended and time.monotonic() < until + 30:
        if match.bot_to_move:
            match.foe_step(); continue
        d = rules.port.decision(match.game)
        if match.act(mine.decide(match.game, d, rules.port).id):
            break
    if match.ended:
        name = _last_blow(match); walk.struck(name); walk.ended(match.ended.winner == match.you); walk.page()
        blows[(match.ended.winner == match.you, name is not None, walk.run.stops[0]["matches"][0]["by"] is not None)] += 1
print("played", played, "(won, a card named, it is one of the deck):", dict(blows))
