"""boards of whole bot matches, as the page would be sent them; and match files. dump.py <n> <level> <out>"""
import json, random, sys
from src.ai.clankers import registry
from src.ai.clankers.bot import HARD, REGULAR, Bot
from src.ai.core.seeds import bot_rng
from src.table.game import Setup
from src.table.match import Match
import dataclasses
n, level, out = int(sys.argv[1]), sys.argv[2], sys.argv[3]
decks = ["forge", "ethos", "mirth", "bulwark"]
boards = []
seen = set()
for k in range(n):
    a, b = decks[k % 4], decks[(k // 4) % 4]
    m = Match(f"{k:012x}", Setup("clankers", seed=100 + k, decks=(a, b), level=level, you=k % 2))
    me = Bot(m.you, REGULAR, bot_rng(k))
    port = m.rules.port
    for _ in range(600):
        if m.ended: break
        if m.bot_to_move: m.foe_step(); continue
        d = port.decision(m.game)
        m.act(me.decide(m.game, d, port).id)
    for s in m.steps:
        x = s.board
        key = (tuple(len(x[w]["robots"]) for w in ("you", "foe")), tuple((l["blocker"] is not None) for l in (x["attack"] or {"lanes": []})["lanes"]), len(x["yard"]), x["phase"],
               tuple(tuple(sorted(len(x["cards"][r]["parts"]) for r in x[w]["robots"])) for w in ("you", "foe")))
        if key in seen: continue
        seen.add(key)
        boards.append({"match": k, "n": s.n, "decks": [a, b], "board": x})
    print(k, a, b, m.ended and m.ended.winner, len(m.steps), len(boards), flush=True)
json.dump(boards, open(out, "w"))
