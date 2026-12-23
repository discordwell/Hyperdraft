import sys
sys.path.insert(0, "~/wt/mend2-kindling")
import uvicorn
from scenes import SCENES
from src.ai.kindling import registry
from src.ai.kindling.port import KindlingGame
own = registry.build_match
def build(seed, a, b, x, y):
    m = own(seed, a, b, x, y)
    if seed in SCENES:
        m.game = KindlingGame(SCENES[seed]())
    return m
registry.build_match = build
from src.server.main import socket_app
uvicorn.run(socket_app, host="127.0.0.1", port=int(sys.argv[1]), log_level="warning")
