"""Every game's match of random moves as the page would hold it, to json: for hear.test in the browser's own code."""
import json, random, sys
from src.table.game import GAME_IDS, Setup, table_game
from src.table.match import Match
out = {}
for game in GAME_IDS:
    rules = table_game(game)
    if rules is None: continue
    you, foe = rules.first_match(); seat = rules.seat_for(you) or 0
    m = Match("0" * 15 + "1", Setup(game, (you, foe) if seat == 0 else (foe, you), seat, 'regular', 3, {}, None)); rng = random.Random(3)
    for _ in range(120):
        while m.foe_step(): pass
        legal = [a for a in m.legal() if not a.disabled_reason]
        if not legal: break
        ends = [a for a in legal if a.kind in ('end', 'end_turn', 'pass', 'done')]
        m.act(rng.choice(ends if ends and rng.random() < .25 else legal).id)
    out[game] = m
import dataclasses; json.dump({g: [dataclasses.asdict(s) for s in m.steps] for g, m in out.items()}, open("/tmp/record/steps.json", "w"), default=str)
