import sys
sys.path.insert(0, "~/wt/mend2-kindling")
import uvicorn
from scenes import SCENES
from src.ai.kindling import registry
from src.ai.kindling.port import KindlingGame
own = registry.build_match
from src.engine import kindling_core as C
FIRST = {920064: ("temper", "mending"), 920066: ("bellows",), 920068: ("bellows",), 920072: ("dew",), 920082: ("harvest",), 920074: ("dew",)}  # what they play before anything else
def first(bot, want):
    move = bot.move
    def go(st):
        able, hand = C.moves(st), {id: card.id for id, card in st.sides[1].hand}
        for kind in ("play", "feed"):
            for m in able:
                if m.kind == kind and (hand.get(m.source) in want or kind == "feed" and want == ("bellows",) and m.source in hand):
                    return m
        return move(st)
    bot.move = go
def build(seed, a, b, x, y):
    m = own(seed, a, b, x, y)
    if seed in SCENES:
        m.game = KindlingGame(SCENES[seed]())
        if seed in FIRST:
            for b in m.bots.values():
                if hasattr(b, 'move'): first(b, FIRST[seed])
    return m
registry.build_match = build
from src.server.main import socket_app
uvicorn.run(socket_app, host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
