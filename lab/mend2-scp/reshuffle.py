import random, sys
sys.path.insert(0, "~/wt/mend2-scp")
from src.ai.scp import registry
from src.ai.scp.port import PORT
from src.engine.scp_core import GUARDS, THIEVES
from src.cards.scp.site import SITES, CREWS
known = matches = shuffled = 0
for seed in range(400):
    pair = (SITES[seed % 4].key, CREWS[seed // 4 % 4].key)
    m = registry.build_match(seed, *pair, *(registry.BOTS["quick"](seed, d) for d in pair))
    hit = sh = False
    while (d := PORT.decision(m.game)) is not None:
        PORT.apply(m.game, m.bots[d.seat].decide(m.game, d, PORT))
        s = m.game.site
        sh = sh or any(e["what"] == "shuffle" and e["side"] == GUARDS for e in s.log)
        hit = hit or any(c in s.seen for c in s.deck[GUARDS])
    matches += 1; known += hit; shuffled += sh
print(matches, "matches,", shuffled, "with the guards' deck shuffled anew,", known, "in which the thieves know a card in that new deck")
