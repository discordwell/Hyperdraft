import sys, hashlib
sys.path.insert(0, sys.argv[1])
from src.ai.clankers import registry
from src.ai.clankers.port import PORT
n = int(sys.argv[3]); lv = sys.argv[2]
for seed, (a, b) in enumerate((registry.pairings() * 9)[:n]):
    m = registry.build_match(seed, a, b, *(registry.BOTS[lv](seed + k, d) for k, d in enumerate((a, b))))
    while (d := PORT.decision(m.game)) is not None:
        assert PORT.apply(m.game, m.bots[d.seat].decide(m.game, d, PORT)).ok
    print(seed, a, b, m.game.state.turn, m.game.state.winner, m.game.digest[:12], flush=True)
