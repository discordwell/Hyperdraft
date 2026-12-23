"""What a thing that can do nothing says of itself, where its ways differ in why: some moves of a few matches in each game."""
import sys, os, collections, time
sys.path.insert(0, os.getcwd())
from src.table.match import Match
from src.table.game import Setup, table_game
for g in "hearthstone kindling pokemon clankers cats scp mtg yugioh minecraft depths finance".split():
    rules = table_game(g); a, b = rules.first_match(); found = collections.OrderedDict(); many = things = 0; t = time.time()
    side = rules.seat_for(a)
    if side == 1: a, b = b, a
    for seed in range(1, 9):
        if time.time() - t > 40: break
        m = Match("t", Setup(game=g, decks=(a, b), level="regular", seed=seed, you=0)); rng = __import__("random").Random(seed)
        for _ in range(150):
            if m.ended or time.time() - t > 40: break
            if m.mover != m.you:
                if m.mover is None or not m.foe_step(): break
                continue
            moves = list(m.now.moves); own = collections.OrderedDict()
            for x in moves:
                if x.source is not None: own.setdefault(x.source, []).append(x)
            for src, all_ in own.items():
                if any(not x.disabled_reason for x in all_): continue
                things += 1; whys = list(dict.fromkeys(x.disabled_reason for x in all_))
                if len(whys) > 1:
                    many += 1; key = tuple(__import__("re").sub(r"\d+", "#", w) for w in whys)
                    found.setdefault(key, " / ".join(f"[{x.kind}] {x.label}: {x.disabled_reason}" for x in all_[:4]))
            can = [x for x in moves if not x.disabled_reason]
            if not can: break
            ends = [x for x in can if x.kind.startswith("end") or x.kind in ("pass", "done")]
            m.act((rng.choice(ends) if ends and rng.random() < .2 else rng.choice(can)).id)
    print(f"== {g}: {things} things that could do nothing, {many} with several reasons")
    for line in list(found.values())[:9]: print("   ", line[:330])
