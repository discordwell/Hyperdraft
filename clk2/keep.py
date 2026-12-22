"""keep.py <port> m:n ... : match m of dump.py as it stood after step n, kept as a match of the server on that port."""
import random, sys
from pathlib import Path
from src.ai.clankers.bot import REGULAR, Bot
from src.ai.core.seeds import bot_rng
from src.table import store
from src.table.game import Setup
from src.table.match import Match
decks = ["forge", "ethos", "mirth", "bulwark"]
folder = Path(f"/tmp/hd-table-{sys.argv[1]}")
for want in sys.argv[2:]:
    k, n = map(int, want.split(":"))
    a, b = decks[k % 4], decks[(k // 4) % 4]
    m = Match(f"{k:04x}{n:08x}", Setup("clankers", seed=100 + k, decks=(a, b), level="regular", you=k % 2))
    me = Bot(m.you, REGULAR, bot_rng(k)); port = m.rules.port
    while not m.ended and len(m.steps) <= n:
        if m.bot_to_move: m.foe_step(); continue
        d = port.decision(m.game); m.act(me.decide(m.game, d, port).id)
    store.save(m, folder)
    x = m.steps[-1].board
    print(m.id, a, b, "you", m.you, "step", m.steps[-1].n, x["phase"], x["active"], len(x["foe"]["robots"]), "v", len(x["you"]["robots"]), "lanes", len((x["attack"] or {"lanes": []})["lanes"]), "to move", m.turn_of)
