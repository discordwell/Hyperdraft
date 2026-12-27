"""How often a person who is asked for a place could take the answer back: Regular plays the person's side."""
import sys, random
from collections import Counter
sys.path.insert(0, sys.argv[1]); 
from src.table.match import Match
from src.table.game import Setup
from src.table.games.cats import GAME
from src.ai.cats import registry
from src.ai.core.port import Decision
said = Counter(); by = Counter()
for seed in range(int(sys.argv[2])):
    rng = random.Random(seed)
    a = rng.choice(["Couch Empire", "Naptime Tyrants", "Snack Rush"]); b = rng.choice(sorted(registry.DECKS))
    m = Match(f"u{seed}", Setup("cats", (a, b), 0, "regular", seed))
    me = registry.BOTS["regular"](seed + 1, a)(m.you)
    for _ in range(80):
        now = m.now
        if now.ended: break
        if now.mover in m.bots:
            m.foe_step(); continue
        d = GAME.port.decision(now.game)
        move = me.decide(now.game, d, GAME.port)
        place = [a for a in now.moves if a.id == move.id][0]
        rnd = now.game.round
        m.act(place.id)
        if place.kind in ("place", "choose", "pass"):
            r = m.now.undo_refusal
            said[place.kind if place.kind == "place" else "choose", r or "CAN"] += 1
print(*said.items(), sep="\n")
